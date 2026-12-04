using Brickhouse.Domain.Activity;
using Microsoft.EntityFrameworkCore;
using Shared.Database;

namespace Brickhouse.Database.Repositories;

public class ActivityRepository(ICustomDbContextFactory<BrickhouseDbContext> dbContextFactory)
    : BaseRepository<ActivityEntry, BrickhouseDbContext>(dbContextFactory), IActivityRepository
{
    public Task<List<ActivityEntry>> ListRecentNonTrackingAsync(int limit, CancellationToken cancellationToken) =>
        Set.AsNoTracking()
            .TagWith(Tag(nameof(ListRecentNonTrackingAsync)))
            .OrderByDescending(entry => entry.At)
            .Take(limit)
            .ToListAsync(cancellationToken);
}
