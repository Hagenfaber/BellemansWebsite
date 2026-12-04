using Brickhouse.Domain.ContentModel;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Pages;

namespace Brickhouse.Domain.Site;

/// <summary>Builds what the website renders from a <see cref="SiteSnapshot"/>: pure functions, no queries.</summary>
public sealed class SiteRenderer(ContentModelProvider contentModel, MediaUrls mediaUrls)
{
    public SiteView? BuildSite(SiteSnapshot snapshot, string language)
    {
        if (!snapshot.IsVisibleLanguage(language))
        {
            return null;
        }

        var values = new ValueResolver(snapshot, language, mediaUrls);
        var navigation = snapshot.Pages
            .Where(page => page.Document.ShowInNavigation && snapshot.IsPageVisibleIn(page, language))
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
            page.Id, page.IsHome, language, SitePaths.For(language, localization.Slug, snapshot.DefaultLanguage), seo,
            AlternatesOf(snapshot, page), SectionsOf(page, values));
    }

    public IReadOnlyList<SitemapPageView> BuildSitemap(SiteSnapshot snapshot) =>
        [.. snapshot.Pages
            .OrderBy(page => page.SortOrder)
            .Select(page => new SitemapPageView(page.Id, page.IsHome, IsNoIndex(snapshot, page), IndexableUrls(snapshot, page)))
            .Where(entry => entry.Urls.Count > 0 || entry.NoIndex)];

    private List<SectionView> SectionsOf(SitePage page, ValueResolver values)
    {
        var sections = new List<SectionView>();
        foreach (var section in page.Document.Sections.Where(section => !section.Hidden))
        {
            var sectionType = contentModel.Definition.FindSectionType(section.Type);
            if (sectionType is not null)
            {
                sections.Add(new SectionView(section.Id, section.Type, values.ResolveValues(section.Values, sectionType.Fields)));
            }
        }

        return sections;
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

    private static string NavigationLabel(SiteSnapshot snapshot, SitePage page, string language)
    {
        var own = page.Document.LocalizationFor(language);
        var fallback = page.Document.LocalizationFor(snapshot.DefaultLanguage);
        return FirstNonBlank(own?.NavigationLabel, fallback?.NavigationLabel, own?.MetaTitle, PageLabels.For(page.Document, page.IsHome, snapshot.DefaultLanguage));
    }

    private static string FirstNonBlank(params string?[] candidates) =>
        candidates.FirstOrDefault(candidate => !string.IsNullOrWhiteSpace(candidate)) ?? string.Empty;
}
