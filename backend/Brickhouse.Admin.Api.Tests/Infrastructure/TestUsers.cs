using Brickhouse.Admin.Api.Authentication;

namespace Brickhouse.Admin.Api.Tests.Infrastructure;

public sealed record TestUser(string Name, params string[] Roles)
{
    public static readonly TestUser Admin = new("Ada Admin", ContentRoles.Editor, ContentRoles.Admin);
    public static readonly TestUser Editor = new("Eddie Editor", ContentRoles.Editor);
    public static readonly TestUser AdminOnly = new("Otto Owner", ContentRoles.Admin);
    public static readonly TestUser NoRole = new("Nora Nobody", "offline_access");
}
