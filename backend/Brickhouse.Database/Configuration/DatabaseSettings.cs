using Shared.Database.Configuration;

namespace Brickhouse.Database.Configuration;

/// <summary>The <c>Database</c> configuration section.</summary>
public sealed class DatabaseSettings : BaseDatabaseSettings
{
    public const string SectionName = "Database";

    /// <summary>
    /// Applies pending migrations and runs the seeder when the Admin API starts. On in Development;
    /// the Public API never writes and ignores it.
    /// </summary>
    public bool MigrateOnStartup { get; set; }
}
