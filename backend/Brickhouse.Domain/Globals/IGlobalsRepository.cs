using Shared.Database;

namespace Brickhouse.Domain.Globals;

public interface IGlobalsRepository : IBaseRepository<SiteGlobals>
{
    void AddVersion(GlobalsVersion version);

    Task<List<GlobalsVersion>> ListVersionsNonTrackingAsync(CancellationToken cancellationToken);

    Task<GlobalsVersion?> GetVersionNonTrackingAsync(int number, CancellationToken cancellationToken);
}
