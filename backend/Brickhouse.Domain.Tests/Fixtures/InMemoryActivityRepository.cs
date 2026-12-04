using Brickhouse.Domain.Activity;

namespace Brickhouse.Domain.Tests.Fixtures;

public sealed class InMemoryActivityRepository : InMemoryRepository<ActivityEntry>, IActivityRepository
{
    public IEnumerable<string> Actions => Items.Select(entry => entry.Action);

    public Task<List<ActivityEntry>> ListRecentNonTrackingAsync(int limit, CancellationToken cancellationToken) =>
        Task.FromResult(Items.OrderByDescending(entry => entry.At).Take(limit).ToList());
}
