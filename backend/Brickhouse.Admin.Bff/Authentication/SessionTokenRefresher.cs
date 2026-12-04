using System.Globalization;
using System.Net.Http.Json;
using System.Text.Json.Serialization;
using Brickhouse.Admin.Bff.Configuration;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.OpenIdConnect;
using Microsoft.Extensions.Options;

namespace Brickhouse.Admin.Bff.Authentication;

/// <summary>
/// Keeps the session's access token fresh. Every request validates the session cookie; when the
/// access token expires within the leeway, the refresh token is redeemed at Keycloak's token
/// endpoint and the renewed tokens are written back into the cookie. A refused refresh (the
/// Keycloak session ended) signs the session out, so the next <c>/api</c> call answers 401.
/// </summary>
public sealed class SessionTokenRefresher(
    IHttpClientFactory httpClientFactory,
    IOptionsMonitor<OpenIdConnectOptions> oidcOptions,
    BffOptions bffOptions,
    TimeProvider time,
    ILogger<SessionTokenRefresher> logger)
{
    public const string HttpClientName = "oidc-token-refresh";

    public async Task ValidateAsync(CookieValidatePrincipalContext context)
    {
        if (!ExpiresSoon(context.Properties))
        {
            return;
        }

        var refreshed = await RefreshAsync(
            context.Properties.GetTokenValue(BffTokenNames.RefreshToken), context.HttpContext.RequestAborted);
        if (refreshed is null)
        {
            context.RejectPrincipal();
            await context.HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
            return;
        }

        Store(context.Properties, refreshed);
        context.ShouldRenew = true;
    }

    private bool ExpiresSoon(AuthenticationProperties properties)
    {
        var expiresAt = properties.GetTokenValue(BffTokenNames.ExpiresAt);
        if (!DateTimeOffset.TryParse(expiresAt, CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind, out var expiry))
        {
            return false;
        }

        return expiry - time.GetUtcNow() <= TimeSpan.FromSeconds(bffOptions.TokenRefreshLeewaySeconds);
    }

    private async Task<RefreshedTokens?> RefreshAsync(string? refreshToken, CancellationToken cancellationToken)
    {
        if (string.IsNullOrEmpty(refreshToken))
        {
            return null;
        }

        var options = oidcOptions.Get(OpenIdConnectDefaults.AuthenticationScheme);
        var configuration = await options.ConfigurationManager!.GetConfigurationAsync(cancellationToken);
        using var request = new HttpRequestMessage(HttpMethod.Post, configuration.TokenEndpoint)
        {
            Content = new FormUrlEncodedContent(new Dictionary<string, string>
            {
                ["grant_type"] = "refresh_token",
                ["refresh_token"] = refreshToken,
                ["client_id"] = options.ClientId!,
                ["client_secret"] = options.ClientSecret!,
            }),
        };

        using var response = await httpClientFactory.CreateClient(HttpClientName).SendAsync(request, cancellationToken);
        if (!response.IsSuccessStatusCode)
        {
            logger.LogInformation("The identity provider refused the session's refresh token ({StatusCode}).",
                (int)response.StatusCode);
            return null;
        }

        return await response.Content.ReadFromJsonAsync<RefreshedTokens>(cancellationToken);
    }

    private void Store(AuthenticationProperties properties, RefreshedTokens tokens)
    {
        properties.UpdateTokenValue(BffTokenNames.AccessToken, tokens.AccessToken);
        properties.UpdateTokenValue(
            BffTokenNames.ExpiresAt,
            time.GetUtcNow().AddSeconds(tokens.ExpiresIn).ToString("o", CultureInfo.InvariantCulture));

        // Keycloak may rotate the refresh token and reissue the ID token; keep the old ones otherwise.
        if (!string.IsNullOrEmpty(tokens.RefreshToken))
        {
            properties.UpdateTokenValue(BffTokenNames.RefreshToken, tokens.RefreshToken);
        }

        if (!string.IsNullOrEmpty(tokens.IdToken))
        {
            properties.UpdateTokenValue(BffTokenNames.IdToken, tokens.IdToken);
        }
    }

    private sealed record RefreshedTokens(
        [property: JsonPropertyName("access_token")] string AccessToken,
        [property: JsonPropertyName("refresh_token")] string? RefreshToken,
        [property: JsonPropertyName("id_token")] string? IdToken,
        [property: JsonPropertyName("expires_in")] int ExpiresIn);
}
