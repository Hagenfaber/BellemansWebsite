namespace Brickhouse.Admin.Api.Authentication;

/// <summary>The Keycloak realm roles of the site's realm this API acts on (every site's realm has them).</summary>
public static class ContentRoles
{
    /// <summary>Edits translations.</summary>
    public const string Editor = "content-editor";

    /// <summary>Everything an editor can do, plus language management.</summary>
    public const string Admin = "content-admin";

    public static readonly IReadOnlyList<string> All = [Editor, Admin];
}
