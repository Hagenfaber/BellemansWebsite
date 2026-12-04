using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Globals;
using Brickhouse.Domain.Languages;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Pages;

namespace Brickhouse.Domain.Site;

/// <summary>Loads a <see cref="SiteSnapshot"/> in four queries.</summary>
public sealed class SiteSnapshotLoader(
    ILanguageRepository languages, IPageRepository pages, IGlobalsRepository globals, IMediaRepository media)
{
    public async Task<SiteSnapshot> LoadAsync(SiteMode mode, CancellationToken cancellationToken)
    {
        var allLanguages = await languages.GetAllNonTrackingAsync(cancellationToken);
        var allPages = mode == SiteMode.Preview
            ? await pages.ListNonTrackingAsync(cancellationToken)
            : await pages.ListPublishedNonTrackingAsync(cancellationToken);
        var siteGlobals = await globals.GetNonTrackingAsync(SiteGlobals.SingletonId, cancellationToken);
        var allMedia = await media.GetAllNonTrackingAsync(cancellationToken);

        return new SiteSnapshot
        {
            Mode = mode,
            Languages = allLanguages,
            Pages = [.. allPages.Select(page => ToSitePage(page, mode))],
            Globals = GlobalsFor(siteGlobals, mode),
            Media = allMedia.ToDictionary(asset => asset.Id),
        };
    }

    private static SitePage ToSitePage(Page page, SiteMode mode) =>
        new(page.Id, page.IsHome, page.SortOrder, mode == SiteMode.Preview ? page.Draft : page.Published!);

    private static GlobalsDocument GlobalsFor(SiteGlobals? siteGlobals, SiteMode mode)
    {
        if (siteGlobals is null)
        {
            return new GlobalsDocument();
        }

        return mode == SiteMode.Preview ? siteGlobals.Draft : siteGlobals.Published ?? new GlobalsDocument();
    }
}
