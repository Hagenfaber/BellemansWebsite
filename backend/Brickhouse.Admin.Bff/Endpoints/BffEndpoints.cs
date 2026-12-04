using System.Security.Claims;
using Brickhouse.Admin.Bff.Configuration;
using Brickhouse.Admin.Bff.Security;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.OpenIdConnect;

namespace Brickhouse.Admin.Bff.Endpoints;

/// <summary>
/// The session endpoints and the SPA's runtime configuration. All are anonymous: the session ones are
/// how a caller obtains, inspects or discards a session, and the configuration is needed before one.
/// </summary>
public static class BffEndpoints
{
    public const string LoginPath = "/bff/login";
    public const string LogoutPath = "/bff/logout";
    public const string SessionPath = "/bff/session";
    public const string ConfigPath = "/bff/config";

    public static IEndpointRouteBuilder MapBffEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapGet(LoginPath, Login).AllowAnonymous();
        endpoints.MapPost(LogoutPath, Logout).AllowAnonymous();
        endpoints.MapGet(SessionPath, Session).AllowAnonymous();
        endpoints.MapGet(ConfigPath, Config).AllowAnonymous();
        return endpoints;
    }

    /// <summary>Starts the OIDC round trip, which ends at <paramref name="returnUrl"/> (local paths only).</summary>
    private static IResult Login(ClaimsPrincipal user, string? returnUrl)
    {
        var target = LocalReturnUrl.Sanitize(returnUrl);
        if (IsSignedIn(user))
        {
            return Results.LocalRedirect(target);
        }

        return Results.Challenge(
            new AuthenticationProperties { RedirectUri = target },
            [OpenIdConnectDefaults.AuthenticationScheme]);
    }

    /// <summary>
    /// A form post (full page navigation): ends the local session and the Keycloak session, which
    /// returns through <c>/signout-callback-oidc</c> to <c>/</c>. The SameSite=Lax session cookie is
    /// not sent with a cross-site form post, so another site cannot sign the user out.
    /// </summary>
    private static IResult Logout(ClaimsPrincipal user)
    {
        if (!IsSignedIn(user))
        {
            return Results.LocalRedirect(LocalReturnUrl.Fallback);
        }

        return Results.SignOut(
            new AuthenticationProperties { RedirectUri = LocalReturnUrl.Fallback },
            [CookieAuthenticationDefaults.AuthenticationScheme, OpenIdConnectDefaults.AuthenticationScheme]);
    }

    private static IResult Session(ClaimsPrincipal user)
    {
        if (!IsSignedIn(user))
        {
            return Results.Unauthorized();
        }

        return Results.Ok(SessionResponse.Map(user));
    }

    /// <summary>The site-specific settings the SPA reads at startup, so one SPA build serves every site.</summary>
    private static IResult Config(BffOptions options) => Results.Ok(new ConfigResponse(options.WebsiteUrl));

    private static bool IsSignedIn(ClaimsPrincipal user) => user.Identity?.IsAuthenticated == true;
}
