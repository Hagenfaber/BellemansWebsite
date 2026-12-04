using Shared.Database;

namespace Brickhouse.Domain.Redirects;

public interface IRedirectRepository : IBaseRepository<Redirect>
{
    /// <summary>Every redirect, read-only, by from-path.</summary>
    Task<List<Redirect>> ListNonTrackingAsync(CancellationToken cancellationToken);

    Task<Redirect?> FindByFromPathNonTrackingAsync(string fromPath, CancellationToken cancellationToken);

    /// <summary>Counts a hit in the database directly, so concurrent hits are never lost.</summary>
    Task RegisterHitAsync(Guid id, DateTime at, CancellationToken cancellationToken);
}
