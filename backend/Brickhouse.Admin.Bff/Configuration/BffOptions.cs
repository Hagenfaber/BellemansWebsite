namespace Brickhouse.Admin.Bff.Configuration;

/// <summary>The <c>Bff</c> configuration section.</summary>
public sealed class BffOptions
{
    public const string SectionName = "Bff";

    /// <summary>The Admin API that <c>/api/**</c> is proxied to.</summary>
    public string AdminApiUrl { get; set; } = "http://localhost:5201";

    /// <summary>
    /// The site's public website, for the admin's links and live preview. Configuration rather than part
    /// of the SPA build, so every site runs the same image.
    /// </summary>
    public string WebsiteUrl { get; set; } = "http://localhost:3000";

    /// <summary>How long before the access token expires the session refreshes it.</summary>
    public int TokenRefreshLeewaySeconds { get; set; } = 60;

    /// <summary>
    /// Where the data-protection keys that encrypt the session cookie are kept. Unset keeps them in
    /// memory, so a restart signs everyone out; a container mounts a volume here.
    /// </summary>
    public string? DataProtectionKeysPath { get; set; }
}
