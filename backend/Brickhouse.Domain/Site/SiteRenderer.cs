using System.Text.Json.Nodes;
using Brickhouse.Domain.ContentModel;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Pages;

namespace Brickhouse.Domain.Site;

/// <summary>Builds what the website renders from a <see cref="SiteSnapshot"/>: pure functions, no queries.</summary>
public sealed class SiteRenderer(ContentModelProvider contentModel, MediaUrls mediaUrls)
{
    /// <summary>The most posts the feed lists.</summary>
    public const int FeedLimit = 50;

    private const string FeedTitleGlobal = "siteName";
    private const string FeedDescriptionGlobal = "organizationDescription";

    public SiteView? BuildSite(SiteSnapshot snapshot, string language)
    {
        if (!snapshot.IsVisibleLanguage(language))
        {
            return null;
        }

        var values = new ValueResolver(snapshot, language, mediaUrls);
        var navigation = snapshot.Pages
            .Where(page => !page.IsPost && page.Document.ShowInNavigation && snapshot.IsPageVisibleIn(page, language))
            .OrderBy(page => page.SortOrder)
            .Select(page => new NavigationItem(page.Id, NavigationLabel(snapshot, page, language), snapshot.PathOf(page, language)!))
            .ToList();

        return new SiteView(
            language, snapshot.DefaultLanguage, snapshot.VisibleLanguages,
            values.ResolveValues(snapshot.Globals.Values, contentModel.Definition.Globals.Fields), navigation);
    }

    public PageView BuildPage(SiteSnapshot snapshot, SitePage page, string language)
    {
        var values = new ValueResolver(snapshot, language, mediaUrls);
        var localization = page.Document.LocalizationFor(language)!;
        var fallback = page.Document.LocalizationFor(snapshot.DefaultLanguage);
        var seo = new SeoView(
            FirstNonBlank(localization.MetaTitle, fallback?.MetaTitle),
            FirstNonBlank(localization.MetaDescription, fallback?.MetaDescription),
            localization.NoIndex,
            values.ResolveImage(localization.OgImage ?? fallback?.OgImage));

        return new PageView(
            page.Id, page.IsHome, page.Kind, language, SitePaths.For(language, snapshot.RouteSlugOf(page, language), snapshot.DefaultLanguage),
            seo, AlternatesOf(snapshot, page), SectionsOf(snapshot, page, language, values), PostOf(snapshot, page, language, values),
            page.LastModified);
    }

    /// <summary>The pages first (in their order), then the posts, newest first.</summary>
    public IReadOnlyList<SitemapPageView> BuildSitemap(SiteSnapshot snapshot) =>
        [.. snapshot.Pages
            .OrderBy(page => page.IsPost)
            .ThenBy(page => page.SortOrder)
            .ThenByDescending(page => page.Document.Post?.Date)
            .Select(page => new SitemapPageView(
                page.Id, page.IsHome, IsNoIndex(snapshot, page), IndexableUrls(snapshot, page), page.LastModified))
            .Where(entry => entry.Urls.Count > 0 || entry.NoIndex)];

    /// <summary>The live posts of the language for the RSS feed, or null when the language is not visible.</summary>
    public FeedView? BuildFeed(SiteSnapshot snapshot, string language)
    {
        if (!snapshot.IsVisibleLanguage(language))
        {
            return null;
        }

        var values = new ValueResolver(snapshot, language, mediaUrls);
        var globals = values.ResolveValues(snapshot.Globals.Values, contentModel.Definition.Globals.Fields);
        var posts = new PostLists(snapshot, language, values).Live();
        return new FeedView(
            language, TextOf(globals, FeedTitleGlobal), TextOf(globals, FeedDescriptionGlobal),
            SitePaths.For(language, string.Empty, snapshot.DefaultLanguage), [.. posts.Take(FeedLimit)]);
    }

    private List<SectionView> SectionsOf(SiteSnapshot snapshot, SitePage page, string language, ValueResolver values)
    {
        var sections = new List<SectionView>();
        foreach (var section in page.Document.Sections.Where(section => !section.Hidden))
        {
            var sectionType = contentModel.Definition.FindSectionType(section.Type);
            if (sectionType is null)
            {
                continue;
            }

            var resolved = values.ResolveValues(section.Values, sectionType.Fields);
            if (section.Type == PostLists.SectionType)
            {
                var limit = resolved[PostLists.LimitField]?.GetValue<double>() is { } number ? (int)number : (int?)null;
                resolved[PostLists.PostsField] = PostLists.ToJson(new PostLists(snapshot, language, values).ForSection(page, limit));
            }

            sections.Add(new SectionView(section.Id, section.Type, resolved));
        }

        return sections;
    }

    private static PostView? PostOf(SiteSnapshot snapshot, SitePage page, string language, ValueResolver values)
    {
        if (snapshot.BlogOf(page) is not { } blog)
        {
            return null;
        }

        var link = new BlogLinkView(blog.Id, NavigationLabel(snapshot, blog, language), snapshot.PathOf(blog, language)!);
        return new PostView(page.Document.Post?.Date, values.ResolveImage(page.Document.Post?.CoverImage), link);
    }

    private static List<AlternateView> AlternatesOf(SiteSnapshot snapshot, SitePage page) =>
        [.. snapshot.VisibleLanguages
            .Where(language => snapshot.IsPageVisibleIn(page, language.Code))
            .Select(language => new AlternateView(language.Code, snapshot.PathOf(page, language.Code)!))];

    /// <summary>The page's URLs in every language it is visible in and not marked noindex.</summary>
    private static List<AlternateView> IndexableUrls(SiteSnapshot snapshot, SitePage page) =>
        [.. AlternatesOf(snapshot, page).Where(url => !page.Document.LocalizationFor(url.Language)!.NoIndex)];

    /// <summary>A page is noindex when it is noindex in the default language, or in every language it shows in.</summary>
    private static bool IsNoIndex(SiteSnapshot snapshot, SitePage page)
    {
        var visible = AlternatesOf(snapshot, page);
        if (visible.Count == 0)
        {
            return false;
        }

        var inDefault = visible.Exists(url => url.Language == snapshot.DefaultLanguage)
            && page.Document.LocalizationFor(snapshot.DefaultLanguage)!.NoIndex;
        return inDefault || visible.TrueForAll(url => page.Document.LocalizationFor(url.Language)!.NoIndex);
    }

    /// <summary>The page's navigation label in the language, else in the default language, else its meta title or label.</summary>
    internal static string NavigationLabel(SiteSnapshot snapshot, SitePage page, string language)
    {
        var own = page.Document.LocalizationFor(language);
        var fallback = page.Document.LocalizationFor(snapshot.DefaultLanguage);
        return FirstNonBlank(own?.NavigationLabel, fallback?.NavigationLabel, own?.MetaTitle, PageLabels.For(page.Document, page.IsHome, snapshot.DefaultLanguage));
    }

    internal static string FirstNonBlank(params string?[] candidates) =>
        candidates.FirstOrDefault(candidate => !string.IsNullOrWhiteSpace(candidate)) ?? string.Empty;

    /// <summary>A resolved text value, or empty.</summary>
    private static string TextOf(JsonObject values, string name) =>
        values[name] is JsonValue value && value.TryGetValue<string>(out var text) ? text : string.Empty;
}
