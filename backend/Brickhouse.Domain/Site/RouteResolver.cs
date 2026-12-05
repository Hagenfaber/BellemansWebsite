using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Redirects;

namespace Brickhouse.Domain.Site;

/// <summary>What a path is: a page, a redirect, or nothing.</summary>
public abstract record RouteOutcome
{
    public sealed record ToPage(string Language, PageView Page) : RouteOutcome;

    public sealed record ToRedirect(string Location, int StatusCode) : RouteOutcome;

    public sealed record NotFound : RouteOutcome;
}

/// <summary>
/// Resolves a site path. A first segment that is a published non-default language code selects that
/// language; the default language's code redirects (301) to the unprefixed path; anything else is the
/// default language. Then the slug (a post's is two segments, <c>blog/my-post</c>), then (not in preview)
/// the redirect table, else nothing.
/// </summary>
public sealed class RouteResolver(
    SiteSnapshotLoader loader, SiteRenderer renderer, IPageRepository pages, IRedirectRepository redirects, TimeProvider time)
{
    /// <summary>A page's slug, or a post's blog page slug and its own.</summary>
    private const int MaxSegments = 2;

    private static readonly RouteOutcome NotFound = new RouteOutcome.NotFound();

    public async Task<RouteOutcome> ResolveAsync(string? path, SiteMode mode, CancellationToken cancellationToken)
    {
        var (normalized, canonical) = SitePaths.Normalize(path, ValidationKeys.Redirect.FromPathInvalid);
        if (normalized.IsFailure)
        {
            return NotFound;
        }

        var snapshot = await loader.LoadAsync(mode, cancellationToken);
        var segments = SitePaths.Segments(canonical);
        if (segments.Count > 0 && segments[0] == snapshot.DefaultLanguage)
        {
            return new RouteOutcome.ToRedirect("/" + string.Join('/', segments.Skip(1)), Redirect.Permanent);
        }

        var language = segments.Count > 0 && segments[0] != snapshot.DefaultLanguage && snapshot.IsVisibleLanguage(segments[0])
            ? segments[0]
            : snapshot.DefaultLanguage;
        var rest = language == snapshot.DefaultLanguage ? segments : segments.Skip(1).ToList();
        var page = rest.Count <= MaxSegments
            ? await FindPageAsync(snapshot, language, string.Join('/', rest), cancellationToken)
            : null;

        if (page is not null)
        {
            return new RouteOutcome.ToPage(language, renderer.BuildPage(snapshot, page, language));
        }

        return mode == SiteMode.Preview ? NotFound : await FindRedirectAsync(canonical, cancellationToken);
    }

    private async Task<SitePage?> FindPageAsync(SiteSnapshot snapshot, string language, string slug, CancellationToken cancellationToken)
    {
        if (snapshot.Mode == SiteMode.Preview)
        {
            return snapshot.Pages.FirstOrDefault(page =>
                snapshot.IsPageVisibleIn(page, language) && snapshot.RouteSlugOf(page, language) == slug);
        }

        var pageId = await pages.FindPageIdByRouteAsync(language, slug, cancellationToken);
        var page = pageId is null ? null : snapshot.FindPage(pageId.Value);
        return page is not null && snapshot.IsPageVisibleIn(page, language) ? page : null;
    }

    private async Task<RouteOutcome> FindRedirectAsync(string path, CancellationToken cancellationToken)
    {
        var redirect = await redirects.FindByFromPathNonTrackingAsync(path, cancellationToken);
        if (redirect is null)
        {
            return NotFound;
        }

        await redirects.RegisterHitAsync(redirect.Id, time.GetUtcNow().UtcDateTime, cancellationToken);
        return new RouteOutcome.ToRedirect(redirect.ToPath, redirect.StatusCode);
    }
}
