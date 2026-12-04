namespace Brickhouse.Admin.Bff.Configuration;

/// <summary>The <c>Oidc</c> configuration section: the confidential Keycloak client this BFF signs in with.</summary>
public sealed class OidcSettings
{
    public const string SectionName = "Oidc";

    /// <summary>The realm URL, which is also the token issuer.</summary>
    public string Authority { get; set; } = string.Empty;

    /// <summary>
    /// Where to read the discovery document when it is not under <see cref="Authority"/>: inside the
    /// compose network Keycloak is reached as <c>keycloak:8080</c> while the browser uses <c>localhost:8190</c>.
    /// </summary>
    public string? MetadataAddress { get; set; }

    public string ClientId { get; set; } = string.Empty;
    public string ClientSecret { get; set; } = string.Empty;
    public bool RequireHttpsMetadata { get; set; } = true;
    public IReadOnlyList<string> Scopes { get; set; } = ["openid", "profile", "email"];
}
