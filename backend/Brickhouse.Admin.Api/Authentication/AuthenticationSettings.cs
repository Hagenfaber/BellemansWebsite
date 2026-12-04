namespace Brickhouse.Admin.Api.Authentication;

/// <summary>The <c>Authentication</c> configuration section: the Keycloak realm that issues access tokens.</summary>
public sealed class AuthenticationSettings
{
    public const string SectionName = "Authentication";

    /// <summary>The realm URL, which is also the token issuer, such as <c>http://localhost:8190/realms/&lt;site&gt;</c>.</summary>
    public string Authority { get; set; } = string.Empty;

    /// <summary>
    /// Where to read the discovery document when it is not under <see cref="Authority"/>: inside the
    /// compose network Keycloak is reached as <c>keycloak:8080</c> while tokens name <c>localhost:8190</c>.
    /// </summary>
    public string? MetadataAddress { get; set; }

    public string Audience { get; set; } = string.Empty;

    public bool RequireHttpsMetadata { get; set; } = true;
}
