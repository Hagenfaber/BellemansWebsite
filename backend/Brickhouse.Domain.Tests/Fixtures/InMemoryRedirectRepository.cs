using Brickhouse.Domain.Redirects;

namespace Brickhouse.Domain.Tests.Fixtures;

public sealed class InMemoryRedirectRepository : InMemoryRepository<Redirect>, IRedirectRepository
{
    /// <summary>Every registered hit, in order.</summary>
    public List<(Guid Id, DateTime At)> Hits { get; } = [];

    public Task<List<Redirect>> ListNonTrackingAsync(CancellationToken cancellationToken) =>
        Task.FromResult(Items.OrderBy(redirect => redirect.FromPath, StringComparer.Ordinal).ToList());

    public Task<Redirect?> FindByFromPathNonTrackingAsync(string fromPath, CancellationToken cancellationToken) =>
        Task.FromResult(Items.Find(redirect => redirect.FromPath == fromPath));

    public Task RegisterHitAsync(Guid id, DateTime at, CancellationToken cancellationToken)
    {
        Hits.Add((id, at));
        return Task.CompletedTask;
    }
}
