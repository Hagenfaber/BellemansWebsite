using Brickhouse.Domain.Redirects;
using Microsoft.EntityFrameworkCore;
using Shared.Database;

namespace Brickhouse.Database.Repositories;

public class RedirectRepository(ICustomDbContextFactory<BrickhouseDbContext> dbContextFactory)
    : BaseRepository<Redirect, BrickhouseDbContext>(dbContextFactory), IRedirectRepository
{
    public Task<List<Redirect>> ListNonTrackingAsync(CancellationToken cancellationToken) =>
        Set.AsNoTracking()
            .TagWith(Tag(nameof(ListNonTrackingAsync)))
            .OrderBy(redirect => redirect.FromPath)
            .ToListAsync(cancellationToken);

    public Task<Redirect?> FindByFromPathNonTrackingAsync(string fromPath, CancellationToken cancellationToken) =>
        Set.AsNoTracking()
            .TagWith(Tag(nameof(FindByFromPathNonTrackingAsync)))
            .FirstOrDefaultAsync(redirect => redirect.FromPath == fromPath, cancellationToken);

    public Task RegisterHitAsync(Guid id, DateTime at, CancellationToken cancellationToken) =>
        Set.TagWith(Tag(nameof(RegisterHitAsync)))
            .Where(redirect => redirect.Id == id)
            .ExecuteUpdateAsync(
                setters => setters
                    .SetProperty(redirect => redirect.HitCount, redirect => redirect.HitCount + 1)
                    .SetProperty(redirect => redirect.LastHitAt, at),
                cancellationToken);
}
