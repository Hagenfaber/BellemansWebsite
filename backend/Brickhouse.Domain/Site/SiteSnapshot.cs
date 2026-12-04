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
public sealed record SitePage(Guid Id, bool IsHome, int SortOrder, PageDocument Document);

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

    /// <summary>Whether the page shows in the language: published in it, or (preview) has an entry for it.</summary>
    public bool IsPageVisibleIn(SitePage page, string language)
    {
        var localization = page.Document.LocalizationFor(language);
        return localization is not null && (Mode == SiteMode.Preview || localization.Published) && IsVisibleLanguage(language);
    }

    public SitePage? FindPage(Guid id) => Pages.FirstOrDefault(page => page.Id == id);

    /// <summary>The page's path in the language, else in the default language, else null.</summary>
    public string? PathOf(SitePage page, string language)
    {
        foreach (var candidate in new[] { language, DefaultLanguage })
        {
            if (IsPageVisibleIn(page, candidate))
            {
                return SitePaths.For(candidate, page.Document.LocalizationFor(candidate)!.Slug, DefaultLanguage);
            }
        }

        return null;
    }
}
