using System.Security.Claims;
using Brickhouse.Admin.Bff.Authentication;

namespace Brickhouse.Admin.Bff.Endpoints;

/// <param name="Name">The display name, falling back to the user name.</param>
/// <param name="Email">The email address, when the ID token carries one.</param>
/// <param name="Roles">The realm roles the ID token carries.</param>
public sealed record SessionResponse(string Name, string? Email, IReadOnlyList<string> Roles)
{
    public static SessionResponse Map(ClaimsPrincipal user) =>
        new(
            user.FindFirstValue(BffClaimTypes.Name) ?? user.FindFirstValue(BffClaimTypes.PreferredUsername) ?? string.Empty,
            user.FindFirstValue(BffClaimTypes.Email),
            [.. user.FindAll(BffClaimTypes.Roles).Select(claim => claim.Value).Distinct(StringComparer.Ordinal)]);
}
