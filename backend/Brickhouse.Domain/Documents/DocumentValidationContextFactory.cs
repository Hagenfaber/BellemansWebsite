using Brickhouse.Domain.Languages;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Pages;

namespace Brickhouse.Domain.Documents;

/// <summary>Reads what validation checks documents against, in three queries.</summary>
public sealed class DocumentValidationContextFactory(
    ILanguageRepository languages, IMediaRepository media, IPageRepository pages)
{
    public async Task<DocumentValidationContext> CreateAsync(CancellationToken cancellationToken)
    {
        var allLanguages = await languages.GetAllNonTrackingAsync(cancellationToken);
        var mediaKinds = await media.ListKindsAsync(cancellationToken);
        var allPages = await pages.ListNonTrackingAsync(cancellationToken);

        return new DocumentValidationContext
        {
            DefaultLanguage = allLanguages.Find(language => language.IsDefault)?.Code ?? string.Empty,
            LanguageCodes = allLanguages.Select(language => language.Code).ToHashSet(StringComparer.Ordinal),
            Media = mediaKinds,
            PageIds = allPages.Select(page => page.Id).ToHashSet(),
            Slugs = [.. allPages.SelectMany(SlugsOf)],
        };
    }

    private static IEnumerable<PageSlug> SlugsOf(Page page)
    {
        var drafted = page.Draft.Localized
            .Select(entry => new PageSlug(page.Id, entry.Key, entry.Value.Slug, IsPublishedRoute: false, page.ParentId));
        var live = page.Routes.Select(route =>
            new PageSlug(page.Id, route.Language, SiteRoutes.OwnSlug(route.Slug), IsPublishedRoute: true, page.ParentId));
        return drafted.Concat(live);
    }
}
