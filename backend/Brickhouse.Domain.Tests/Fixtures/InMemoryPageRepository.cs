using Brickhouse.Domain.Pages;

namespace Brickhouse.Domain.Tests.Fixtures;

public sealed class InMemoryPageRepository : InMemoryRepository<Page>, IPageRepository
{
    public List<PageVersion> Versions { get; } = [];

    public Task<Page?> GetWithRoutesAsync(Guid id, CancellationToken cancellationToken) => GetAsync(id, cancellationToken);

    public Task<List<Page>> ListWithRoutesAsync(CancellationToken cancellationToken) => Task.FromResult(BySortOrder());

    public Task<List<Page>> ListNonTrackingAsync(CancellationToken cancellationToken) => Task.FromResult(BySortOrder());

    public Task<List<Page>> ListPublishedNonTrackingAsync(CancellationToken cancellationToken) =>
        Task.FromResult(BySortOrder().FindAll(page => page.Published is not null));

    public Task<Guid?> FindPageIdByRouteAsync(string language, string slug, CancellationToken cancellationToken) =>
        Task.FromResult(Items.SelectMany(page => page.Routes)
            .FirstOrDefault(route => route.Language == language && route.Slug == slug)?.PageId);

    public Task<bool> AnyAsync(CancellationToken cancellationToken) => Task.FromResult(Items.Count > 0);

    public Task<List<Page>> ListDueAsync(DateTime now, CancellationToken cancellationToken) =>
        Task.FromResult(Items.FindAll(page => page.ScheduledPublishAt <= now));

    public void AddVersion(PageVersion version) => Versions.Add(version);

    public Task<List<PageVersion>> ListVersionsNonTrackingAsync(Guid pageId, CancellationToken cancellationToken) =>
        Task.FromResult(Versions.FindAll(version => version.PageId == pageId));

    public Task<PageVersion?> GetVersionNonTrackingAsync(Guid pageId, int number, CancellationToken cancellationToken) =>
        Task.FromResult(Versions.Find(version => version.PageId == pageId && version.Number == number));

    private List<Page> BySortOrder() => [.. Items.OrderBy(page => page.SortOrder)];
}
