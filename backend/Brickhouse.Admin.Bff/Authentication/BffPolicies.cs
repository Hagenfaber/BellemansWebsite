using Microsoft.AspNetCore.Authorization;

namespace Brickhouse.Admin.Bff.Authentication;

public static class BffPolicies
{
    /// <summary>A signed-in session: what <c>/api/**</c> requires before anything is proxied.</summary>
    public const string Session = "BffSession";

    /// <summary>
    /// Registers <see cref="Session"/> and makes it the fallback, so a route that declares nothing is
    /// closed. The login, logout, session and health endpoints opt out with <c>AllowAnonymous</c>.
    /// </summary>
    public static void Configure(AuthorizationOptions options)
    {
        var session = new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build();
        options.AddPolicy(Session, session);
        options.FallbackPolicy = session;
    }
}
