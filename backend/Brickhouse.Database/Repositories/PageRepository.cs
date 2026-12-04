using Brickhouse.Domain.Pages;
using Microsoft.EntityFrameworkCore;
using Shared.Database;

namespace Brickhouse.Database.Repositories;

public class PageRepository(ICustomDbContextFactory<BrickhouseDbContext> dbContextFactory)
    : BaseRepository<Page, BrickhouseDbContext>(dbContextFactory), IPageRepository
{
    private DbSet<PageVersion> Versions => Context.Set<PageVersion>();

    public Task<Page?> GetWithRoutesAsync(Guid id, CancellationToken cancellationToken) =>
        Set.Include(page => page.Routes)
            .TagWith(Tag(nameof(GetWithRoutesAsync)))
            .FirstOrDefaultAsync(page => page.Id == id, cancellationToken);

    public Task<List<Page>> ListWithRoutesAsync(CancellationToken cancellationToken) =>
        Set.Include(page => page.Routes)
            .TagWith(Tag(nameof(ListWithRoutesAsync)))
            .OrderBy(page => page.SortOrder)
            .ToListAsync(cancellationToken);

    public Task<List<Page>> ListNonTrackingAsync(CancellationToken cancellationToken) =>
        Set.AsNoTracking()
            .Include(page => page.Routes)
            .TagWith(Tag(nameof(ListNonTrackingAsync)))
            .OrderBy(page => page.SortOrder)
            .ToListAsync(cancellationToken);

    public Task<List<Page>> ListPublishedNonTrackingAsync(CancellationToken cancellationToken) =>
        Set.AsNoTracking()
            .Include(page => page.Routes)
            .TagWith(Tag(nameof(ListPublishedNonTrackingAsync)))
            .Where(page => page.Published != null)
            .OrderBy(page => page.SortOrder)
            .ToListAsync(cancellationToken);

    public Task<Guid?> FindPageIdByRouteAsync(string language, string slug, CancellationToken cancellationToken) =>
        Context.Set<PageRoute>()
            .AsNoTracking()
            .TagWith(Tag(nameof(FindPageIdByRouteAsync)))
            .Where(route => route.Language == language && route.Slug == slug)
            .Select(route => (Guid?)route.PageId)
            .FirstOrDefaultAsync(cancellationToken);

    public Task<bool> AnyAsync(CancellationToken cancellationToken) =>
        Set.TagWith(Tag(nameof(AnyAsync))).AnyAsync(cancellationToken);

    public Task<List<Page>> ListDueAsync(DateTime now, CancellationToken cancellationToken) =>
        Set.Include(page => page.Routes)
            .TagWith(Tag(nameof(ListDueAsync)))
            .Where(page => page.ScheduledPublishAt != null && page.ScheduledPublishAt <= now)
            .ToListAsync(cancellationToken);

    public void AddVersion(PageVersion version) => Versions.Add(version);

    public Task<List<PageVersion>> ListVersionsNonTrackingAsync(Guid pageId, CancellationToken cancellationToken) =>
        Versions.AsNoTracking()
            .TagWith(Tag(nameof(ListVersionsNonTrackingAsync)))
            .Where(version => version.PageId == pageId)
            .OrderByDescending(version => version.Number)
            .ToListAsync(cancellationToken);

    public Task<PageVersion?> GetVersionNonTrackingAsync(Guid pageId, int number, CancellationToken cancellationToken) =>
        Versions.AsNoTracking()
            .TagWith(Tag(nameof(GetVersionNonTrackingAsync)))
            .FirstOrDefaultAsync(version => version.PageId == pageId && version.Number == number, cancellationToken);
}
