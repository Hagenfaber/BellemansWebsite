using Microsoft.AspNetCore.Authorization;

namespace Brickhouse.Admin.Api.Authentication;

public static class AdminPolicies
{
    /// <summary>Either content role: reading everything and editing translations.</summary>
    public const string ContentEditor = "ContentEditor";

    /// <summary>The admin role: language management.</summary>
    public const string ContentAdmin = "ContentAdmin";

    /// <summary>
    /// Registers both policies. The fallback is the editor policy, so an endpoint that forgets its
    /// <c>[Authorize]</c> still needs a content role instead of being open; only an explicit
    /// <c>[AllowAnonymous]</c> (the health probe) opts out.
    /// </summary>
    public static void Configure(AuthorizationOptions options)
    {
        var editor = new AuthorizationPolicyBuilder()
            .RequireAuthenticatedUser()
            .RequireRole(ContentRoles.Editor, ContentRoles.Admin)
            .Build();

        options.AddPolicy(ContentEditor, editor);
        options.AddPolicy(ContentAdmin, policy => policy
            .RequireAuthenticatedUser()
            .RequireRole(ContentRoles.Admin));
        options.FallbackPolicy = editor;
    }
}
