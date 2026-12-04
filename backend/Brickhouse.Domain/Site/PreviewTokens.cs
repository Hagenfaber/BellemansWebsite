using System.Buffers.Text;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Options;

namespace Brickhouse.Domain.Site;

/// <summary>The <c>Preview</c> configuration section, shared by the Admin API (issues) and the Public API (verifies).</summary>
public sealed class PreviewOptions
{
    public const string SectionName = "Preview";

    /// <summary>The HMAC-SHA256 key; at least 32 characters.</summary>
    public string SigningKey { get; set; } = string.Empty;
}

public sealed record PreviewToken(string Token, DateTime ExpiresAt);

/// <summary>
/// Short-lived tokens that unlock the draft preview: <c>base64url(payload).base64url(hmac)</c> where the
/// payload is <c>{ sub, exp }</c> and the HMAC-SHA256 is keyed with <see cref="PreviewOptions.SigningKey"/>.
/// </summary>
public sealed class PreviewTokens(IOptions<PreviewOptions> options, TimeProvider time)
{
    public const int MinimumKeyLength = 32;
    public static readonly TimeSpan Lifetime = TimeSpan.FromMinutes(30);

    public PreviewToken Issue(string subject)
    {
        var expiresAt = time.GetUtcNow().Add(Lifetime);
        var payload = JsonSerializer.SerializeToUtf8Bytes(new Payload(subject, expiresAt.ToUnixTimeSeconds()));
        var encoded = Base64Url.EncodeToString(payload);
        return new PreviewToken($"{encoded}.{Base64Url.EncodeToString(Sign(encoded))}", expiresAt.UtcDateTime);
    }

    /// <summary>Whether the token was issued with this key and has not expired.</summary>
    public bool IsValid(string? token)
    {
        var parts = token?.Split('.');
        if (parts is not { Length: 2 } || !TryDecode(parts[1], out var signature))
        {
            return false;
        }

        if (!CryptographicOperations.FixedTimeEquals(signature, Sign(parts[0])) || !TryDecode(parts[0], out var payload))
        {
            return false;
        }

        var claims = TryRead(payload);
        return claims is not null && claims.Exp > time.GetUtcNow().ToUnixTimeSeconds();
    }

    private byte[] Sign(string encodedPayload)
    {
        var key = options.Value.SigningKey;
        if (key.Length < MinimumKeyLength)
        {
            throw new InvalidOperationException(
                $"Preview:SigningKey must be at least {MinimumKeyLength} characters; previews cannot be signed without it.");
        }

        return HMACSHA256.HashData(Encoding.UTF8.GetBytes(key), Encoding.ASCII.GetBytes(encodedPayload));
    }

    private static bool TryDecode(string value, out byte[] bytes)
    {
        bytes = [];
        if (!Base64Url.IsValid(value))
        {
            return false;
        }

        bytes = Base64Url.DecodeFromChars(value);
        return true;
    }

    private static Payload? TryRead(byte[] payload)
    {
        try
        {
            return JsonSerializer.Deserialize<Payload>(payload);
        }
        catch (JsonException)
        {
            return null;
        }
    }

    private sealed record Payload(
        [property: System.Text.Json.Serialization.JsonPropertyName("sub")] string Sub,
        [property: System.Text.Json.Serialization.JsonPropertyName("exp")] long Exp);
}
