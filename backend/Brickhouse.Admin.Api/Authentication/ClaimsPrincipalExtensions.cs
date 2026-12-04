using System.Security.Claims;

namespace Brickhouse.Admin.Api.Authentication;

public static class ClaimsPrincipalExtensions
{
    public static string Subject(this ClaimsPrincipal user) =>
        user.FindFirstValue(AdminClaimTypes.Subject) ?? string.Empty;

    /// <summary>The name an edit is recorded under: the display name, else the user name, else the subject.</summary>
    public static string DisplayName(this ClaimsPrincipal user) =>
        FirstNonBlank(user, AdminClaimTypes.Name, AdminClaimTypes.PreferredUsername, AdminClaimTypes.Subject)
        ?? string.Empty;

    public static string? Email(this ClaimsPrincipal user) => user.FindFirstValue(AdminClaimTypes.Email);

    /// <summary>The content roles the user holds; Keycloak's built-in realm roles are left out.</summary>
    public static IReadOnlyList<string> ContentRolesHeld(this ClaimsPrincipal user) =>
        [.. ContentRoles.All.Where(user.IsInRole)];

    private static string? FirstNonBlank(ClaimsPrincipal user, params string[] claimTypes) =>
        claimTypes
            .Select(user.FindFirstValue)
            .FirstOrDefault(value => !string.IsNullOrWhiteSpace(value));
}
