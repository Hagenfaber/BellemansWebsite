using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Languages;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Pages;

namespace Brickhouse.Domain.Site;

/// <summary>Published content for visitors; drafts (every language, unpublished pages included) for preview.</summary>
public enum SiteMode
{
    Published,
    Preview,
}

/// <summary>A page as the site renders it: the published document, or the draft in preview.</summary>
/// <param name="LastModified">When the document changed last (UTC): its publication, or the draft's last save in preview.</param>
/// <param name="ParentId">A post's blog page; null for an ordinary page.</param>
public sealed record SitePage(Guid Id, bool IsHome, int SortOrder, PageDocument Document, DateTime LastModified, Guid? ParentId = null)
{
    public PageKind Kind => ParentId is null ? PageKind.Page : PageKind.Post;

    public bool IsPost => ParentId is not null;
}

/// <summary>Everything one rendering reads, loaded once per request.</summary>
public sealed class SiteSnapshot
{
    public required SiteMode Mode { get; init; }
    public required IReadOnlyList<Language> Languages { get; init; }
    public required IReadOnlyList<SitePage> Pages { get; init; }
    public required GlobalsDocument Globals { get; init; }
    public required IReadOnlyDictionary<Guid, MediaAsset> Media { get; init; }

    public string DefaultLanguage => Languages.FirstOrDefault(language => language.IsDefault)?.Code ?? string.Empty;

    /// <summary>The languages a visitor can see (the published ones), or every language in preview; the default first.</summary>
    public IReadOnlyList<Language> VisibleLanguages =>
        [.. Languages
            .Where(language => Mode == SiteMode.Preview || language.IsPublished)
            .OrderByDescending(language => language.IsDefault)
            .ThenBy(language => language.Name, StringComparer.Ordinal)];

    public bool IsVisibleLanguage(string code) => VisibleLanguages.Any(language => language.Code == code);

    /// <summary>
    /// Whether the page shows in the language: published in it, or (preview) has an entry for it. A post
    /// shows only where its blog page does too.
    /// </summary>
    public bool IsPageVisibleIn(SitePage page, string language)
    {
        var localization = page.Document.LocalizationFor(language);
        var shows = localization is not null && (Mode == SiteMode.Preview || localization.Published) && IsVisibleLanguage(language);
        if (!shows || !page.IsPost)
        {
            return shows;
        }

        return BlogOf(page) is { } blog && IsPageVisibleIn(blog, language);
    }

    public SitePage? FindPage(Guid id) => Pages.FirstOrDefault(page => page.Id == id);

    /// <summary>A post's blog page, or null for an ordinary page (or a post whose blog page is not in the snapshot).</summary>
    public SitePage? BlogOf(SitePage page) =>
        page.ParentId is { } blogId && FindPage(blogId) is { IsPost: false } blog ? blog : null;

    /// <summary>
    /// The path of a page visible in the language, below the language prefix: its slug, or for a post its
    /// blog page's slug and its own (<c>blog/my-post</c>).
    /// </summary>
    public string RouteSlugOf(SitePage page, string language)
    {
        var slug = page.Document.LocalizationFor(language)!.Slug;
        return BlogOf(page) is { } blog ? SiteRoutes.PostSlug(RouteSlugOf(blog, language), slug) : slug;
    }

    /// <summary>The page's path in the language, else in the default language, else null.</summary>
    public string? PathOf(SitePage page, string language)
    {
        foreach (var candidate in new[] { language, DefaultLanguage })
        {
            if (IsPageVisibleIn(page, candidate))
            {
                return SitePaths.For(candidate, RouteSlugOf(page, candidate), DefaultLanguage);
            }
        }

        return null;
    }
}
