using Brickhouse.Domain.Globals;
using Microsoft.EntityFrameworkCore;
using Shared.Database;

namespace Brickhouse.Database.Repositories;

public class GlobalsRepository(ICustomDbContextFactory<BrickhouseDbContext> dbContextFactory)
    : BaseRepository<SiteGlobals, BrickhouseDbContext>(dbContextFactory), IGlobalsRepository
{
    private DbSet<GlobalsVersion> Versions => Context.Set<GlobalsVersion>();

    public void AddVersion(GlobalsVersion version) => Versions.Add(version);

    public Task<List<GlobalsVersion>> ListVersionsNonTrackingAsync(CancellationToken cancellationToken) =>
        Versions.AsNoTracking()
            .TagWith(Tag(nameof(ListVersionsNonTrackingAsync)))
            .OrderByDescending(version => version.Number)
            .ToListAsync(cancellationToken);

    public Task<GlobalsVersion?> GetVersionNonTrackingAsync(int number, CancellationToken cancellationToken) =>
        Versions.AsNoTracking()
            .TagWith(Tag(nameof(GetVersionNonTrackingAsync)))
            .FirstOrDefaultAsync(version => version.Number == number, cancellationToken);
}
