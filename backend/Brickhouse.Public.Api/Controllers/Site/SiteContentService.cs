using Brickhouse.Domain.Site;
using Brickhouse.Public.Api.Controllers.Site.Models;

namespace Brickhouse.Public.Api.Controllers.Site;

/// <summary>The site reads, shared by the published and the preview endpoints.</summary>
public sealed class SiteContentService(SiteSnapshotLoader loader, SiteRenderer renderer, RouteResolver routes)
{
    public async Task<SiteResponse?> GetSiteAsync(string languageCode, SiteMode mode, CancellationToken cancellationToken)
    {
        var snapshot = await loader.LoadAsync(mode, cancellationToken);
        var site = renderer.BuildSite(snapshot, languageCode);
        return site is null ? null : SiteResponse.Map(site);
    }

    public async Task<RouteResolution?> ResolveAsync(string? path, SiteMode mode, CancellationToken cancellationToken)
    {
        var resolution = await routes.ResolveAsync(path, mode, cancellationToken);
        return resolution is Domain.Site.RouteOutcome.NotFound ? null : RouteResolution.Map(resolution);
    }

    public async Task<FeedResponse?> GetFeedAsync(string languageCode, CancellationToken cancellationToken)
    {
        var snapshot = await loader.LoadAsync(SiteMode.Published, cancellationToken);
        var feed = renderer.BuildFeed(snapshot, languageCode);
        return feed is null ? null : FeedResponse.Map(feed);
    }

    public async Task<SitemapResponse> GetSitemapAsync(CancellationToken cancellationToken)
    {
        var snapshot = await loader.LoadAsync(SiteMode.Published, cancellationToken);
        return SitemapResponse.Map(renderer.BuildSitemap(snapshot));
    }
}
