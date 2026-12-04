using System.Security.Claims;
using System.Text.Encodings.Web;
using Brickhouse.Admin.Api.Authentication;
using Microsoft.AspNetCore.Authentication;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Brickhouse.Admin.Api.Tests.Infrastructure;

/// <summary>
/// Stands in for the Keycloak bearer token: a request carrying <see cref="UserHeader"/> is
/// authenticated as that user with the comma-separated realm roles in <see cref="RolesHeader"/>, under
/// the same claim names a Keycloak access token has. A request without it is anonymous.
/// </summary>
public sealed class TestAuthHandler(
    IOptionsMonitor<AuthenticationSchemeOptions> options,
    ILoggerFactory logger,
    UrlEncoder encoder)
    : AuthenticationHandler<AuthenticationSchemeOptions>(options, logger, encoder)
{
    public const string SchemeName = "Test";
    public const string UserHeader = "X-Test-User";
    public const string RolesHeader = "X-Test-Roles";

    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        if (!Request.Headers.TryGetValue(UserHeader, out var user))
        {
            return Task.FromResult(AuthenticateResult.NoResult());
        }

        var name = user.ToString();
        List<Claim> claims =
        [
            new(AdminClaimTypes.Subject, $"sub-{name}"),
            new(AdminClaimTypes.Name, name),
            new(AdminClaimTypes.Email, $"{name.Replace(' ', '.').ToLowerInvariant()}@example.test"),
        ];
        var roles = Request.Headers[RolesHeader].ToString().Split(',', StringSplitOptions.RemoveEmptyEntries);
        claims.AddRange(roles.Select(role => new Claim(AdminClaimTypes.Roles, role)));

        var identity = new ClaimsIdentity(claims, SchemeName, AdminClaimTypes.Name, AdminClaimTypes.Roles);
        var ticket = new AuthenticationTicket(new ClaimsPrincipal(identity), SchemeName);
        return Task.FromResult(AuthenticateResult.Success(ticket));
    }
}
