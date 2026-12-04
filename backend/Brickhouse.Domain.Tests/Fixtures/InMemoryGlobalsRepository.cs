using Brickhouse.Domain.Globals;

namespace Brickhouse.Domain.Tests.Fixtures;

public sealed class InMemoryGlobalsRepository : InMemoryRepository<SiteGlobals>, IGlobalsRepository
{
    public List<GlobalsVersion> Versions { get; } = [];

    public void AddVersion(GlobalsVersion version) => Versions.Add(version);

    public Task<List<GlobalsVersion>> ListVersionsNonTrackingAsync(CancellationToken cancellationToken) =>
        Task.FromResult(Versions.ToList());

    public Task<GlobalsVersion?> GetVersionNonTrackingAsync(int number, CancellationToken cancellationToken) =>
        Task.FromResult(Versions.Find(version => version.Number == number));
}
