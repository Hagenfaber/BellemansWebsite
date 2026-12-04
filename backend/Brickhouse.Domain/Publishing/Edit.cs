namespace Brickhouse.Domain.Publishing;

/// <summary>Who changed something, and when (UTC).</summary>
public sealed record Edit(string User, DateTime At)
{
    /// <summary>The author of everything the seeder creates.</summary>
    public const string SeedUser = "seed";

    /// <summary>The author of a scheduled publication.</summary>
    public const string SchedulerUser = "scheduler";
}

/// <summary>Where a document stands: never published, published as is, or published with unpublished changes.</summary>
public enum PublicationStatus
{
    Draft,
    Published,
    Changed,
}
