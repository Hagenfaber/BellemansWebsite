using Shared.Database;

namespace Brickhouse.Domain.Pages;

public interface IPageRepository : IBaseRepository<Page>
{
    /// <summary>The page with its routes, tracked.</summary>
    Task<Page?> GetWithRoutesAsync(Guid id, CancellationToken cancellationToken);

    /// <summary>Every page with its routes, tracked, by sort order.</summary>
    Task<List<Page>> ListWithRoutesAsync(CancellationToken cancellationToken);

    /// <summary>Every page with its routes, read-only, by sort order.</summary>
    Task<List<Page>> ListNonTrackingAsync(CancellationToken cancellationToken);

    /// <summary>Every page that has been published, read-only, by sort order.</summary>
    Task<List<Page>> ListPublishedNonTrackingAsync(CancellationToken cancellationToken);

    /// <summary>The page published at this route slug (a post's is <c>blog/my-post</c>) in this language: one indexed lookup.</summary>
    Task<Guid?> FindPageIdByRouteAsync(string language, string slug, CancellationToken cancellationToken);

    Task<bool> AnyAsync(CancellationToken cancellationToken);

    /// <summary>Pages whose scheduled publication is due, tracked.</summary>
    Task<List<Page>> ListDueAsync(DateTime now, CancellationToken cancellationToken);

    void AddVersion(PageVersion version);

    Task<List<PageVersion>> ListVersionsNonTrackingAsync(Guid pageId, CancellationToken cancellationToken);

    Task<PageVersion?> GetVersionNonTrackingAsync(Guid pageId, int number, CancellationToken cancellationToken);
}
