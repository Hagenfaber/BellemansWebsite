namespace Brickhouse.Database.Configuration;

/// <summary>The <c>Site</c> configuration section: what makes this installation one particular site.</summary>
public sealed class SiteOptions
{
    public const string SectionName = "Site";

    /// <summary>The directory of the site's seed bundle; unset seeds nothing (a warning is logged).</summary>
    public string? SeedPath { get; set; }
}
