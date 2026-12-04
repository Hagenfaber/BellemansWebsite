namespace Brickhouse.Admin.Bff.Authentication;

/// <summary>ID token claims under their JWT names; inbound claim mapping is off.</summary>
public static class BffClaimTypes
{
    public const string Name = "name";
    public const string PreferredUsername = "preferred_username";
    public const string Email = "email";

    /// <summary>The realm roles as a flat multivalued claim, added by the client's protocol mapper.</summary>
    public const string Roles = "roles";
}
