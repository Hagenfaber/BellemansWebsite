namespace Brickhouse.Domain.Pages;

/// <summary>A path that changed: the old address now redirects to the new one.</summary>
public sealed record PathMove(string From, string To);

/// <summary>The live paths of published pages, and how they move when a page is republished.</summary>
public static class SiteRoutes
{
    public static IReadOnlySet<string> LivePaths(IEnumerable<Page> pages, string defaultLanguage) =>
        pages.SelectMany(page => page.Routes)
            .Select(route => SitePaths.For(route.Language, route.Slug, defaultLanguage))
            .ToHashSet(StringComparer.Ordinal);

    /// <summary>The live paths of one page, one per language it is published in.</summary>
    public static IReadOnlyList<string> LivePathsOf(Page page, string defaultLanguage) =>
        [.. page.Routes.Select(route => SitePaths.For(route.Language, route.Slug, defaultLanguage))];

    /// <summary>
    /// Every path a publication touched: the live ones, the old ones that now redirect, and those of
    /// languages it withdrew.
    /// </summary>
    public static IReadOnlyList<string> TouchedPaths(RouteChange change, string defaultLanguage) =>
        [.. change.Previous.Concat(change.Current)
            .Select(route => SitePaths.For(route.Language, route.Slug, defaultLanguage))
            .Distinct(StringComparer.Ordinal)];

    /// <summary>The path of <paramref name="page"/> in <paramref name="language"/>, else in the default language, else home.</summary>
    public static string PathOf(Page page, string language, string defaultLanguage)
    {
        var route = page.Routes.FirstOrDefault(candidate => candidate.Language == language)
            ?? page.Routes.FirstOrDefault(candidate => candidate.Language == defaultLanguage);
        return route is null ? SitePaths.Root : SitePaths.For(route.Language, route.Slug, defaultLanguage);
    }

    /// <summary>The route slug of a post: its blog page's slug, then its own (<c>blog/my-post</c>).</summary>
    public static string PostSlug(string blogSlug, string postSlug) => $"{blogSlug}/{postSlug}";

    /// <summary>The page's own slug in a route slug: the last segment (a post's), or the whole.</summary>
    public static string OwnSlug(string routeSlug) => routeSlug[(routeSlug.LastIndexOf('/') + 1)..];

    /// <summary>Every language whose published slug changed: its old path moves to the new one.</summary>
    public static IReadOnlyList<PathMove> Moves(RouteChange change, string defaultLanguage)
    {
        var moves = new List<PathMove>();
        foreach (var previous in change.Previous)
        {
            var current = change.Current.FirstOrDefault(route => route.Language == previous.Language);
            if (current is not null && current.Slug != previous.Slug)
            {
                moves.Add(new PathMove(
                    SitePaths.For(previous.Language, previous.Slug, defaultLanguage),
                    SitePaths.For(current.Language, current.Slug, defaultLanguage)));
            }
        }

        return moves;
    }
}
