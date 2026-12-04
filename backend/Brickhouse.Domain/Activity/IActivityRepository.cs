using Shared.Database;

namespace Brickhouse.Domain.Activity;

public interface IActivityRepository : IBaseRepository<ActivityEntry>
{
    /// <summary>The latest entries, newest first.</summary>
    Task<List<ActivityEntry>> ListRecentNonTrackingAsync(int limit, CancellationToken cancellationToken);
}
