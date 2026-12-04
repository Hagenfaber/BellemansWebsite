namespace Brickhouse.Admin.Api.Authentication;

/// <summary>
/// The claims of a Keycloak access token, under their JWT names: inbound claim mapping is off, so
/// <c>sub</c> stays <c>sub</c> rather than becoming a long SOAP claim type.
/// </summary>
public static class AdminClaimTypes
{
    public const string Subject = "sub";
    public const string Name = "name";
    public const string PreferredUsername = "preferred_username";
    public const string Email = "email";

    /// <summary>The realm roles as a flat multivalued claim, added by the client's protocol mapper.</summary>
    public const string Roles = "roles";
}
