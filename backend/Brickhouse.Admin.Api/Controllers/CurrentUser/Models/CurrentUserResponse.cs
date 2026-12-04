using System.ComponentModel;
using System.Security.Claims;
using Brickhouse.Admin.Api.Authentication;

namespace Brickhouse.Admin.Api.Controllers.CurrentUser.Models;

public class CurrentUserResponse
{
    [Description("The token's subject (sub): the user's stable Keycloak identifier.")]
    public required string Subject { get; init; }

    [Description("The user's display name, falling back to the user name.")]
    public required string Name { get; init; }

    [Description("The user's email address, when the token carries one.")]
    public string? Email { get; init; }

    [Description("The content roles the user holds: content-editor and/or content-admin.")]
    public required IReadOnlyList<string> Roles { get; init; }

    public static CurrentUserResponse Map(ClaimsPrincipal user) => new()
    {
        Subject = user.Subject(),
        Name = user.DisplayName(),
        Email = user.Email(),
        Roles = user.ContentRolesHeld(),
    };
}
