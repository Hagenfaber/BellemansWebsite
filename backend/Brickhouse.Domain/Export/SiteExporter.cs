using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Globals;
using Brickhouse.Domain.Languages;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Redirects;

namespace Brickhouse.Domain.Export;

/// <summary>
/// Everything the site is made of, as one portable JSON document: languages, globals and pages (draft
/// and published, in the same document format as the seed), redirects, and the media metadata with
/// the URLs of every stored file.
/// </summary>
public sealed record SiteExport(
    int FormatVersion,
    DateTime ExportedAt,
    IReadOnlyList<LanguageExport> Languages,
    DocumentExport<GlobalsDocument>? Globals,
    IReadOnlyList<PageExport> Pages,
    IReadOnlyList<RedirectExport> Redirects,
    IReadOnlyList<MediaExport> Media);

public sealed record LanguageExport(string Code, string Name, bool IsDefault, bool IsPublished);

public sealed record DocumentExport<TDocument>(
    TDocument Draft, TDocument? Published, int Revision, DateTime? PublishedAt, string? PublishedBy);

/// <param name="ParentId">A post's blog page; null for an ordinary page.</param>
public sealed record PageExport(Guid Id, bool IsHome, PageKind Kind, Guid? ParentId, int SortOrder, DocumentExport<PageDocument> Document);

public sealed record RedirectExport(string FromPath, string ToPath, int StatusCode, bool Automatic);

public sealed record MediaExport(
    Guid Id, MediaKind Kind, string FileName, string ContentType, long Size, int? Width, int? Height,
    double FocalX, double FocalY, IReadOnlyDictionary<string, string> Alt, string Url, IReadOnlyList<string> Files);

public sealed class SiteExporter(
    ILanguageRepository languages,
    IGlobalsRepository globals,
    IPageRepository pages,
    IRedirectRepository redirects,
    IMediaRepository media,
    MediaUrls mediaUrls,
    TimeProvider time)
{
    public const int FormatVersion = 1;

    public async Task<SiteExport> ExportAsync(CancellationToken cancellationToken)
    {
        var allLanguages = await languages.GetAllNonTrackingAsync(cancellationToken);
        var siteGlobals = await globals.GetNonTrackingAsync(SiteGlobals.SingletonId, cancellationToken);
        var allPages = await pages.ListNonTrackingAsync(cancellationToken);
        var allRedirects = await redirects.ListNonTrackingAsync(cancellationToken);
        var allMedia = await media.SearchNonTrackingAsync(null, null, cancellationToken);

        return new SiteExport(
            FormatVersion,
            time.GetUtcNow().UtcDateTime,
            [.. allLanguages.Select(language => new LanguageExport(language.Code, language.Name, language.IsDefault, language.IsPublished))],
            siteGlobals is null ? null : DocumentOf(siteGlobals),
            [.. allPages.Select(page => new PageExport(page.Id, page.IsHome, page.Kind, page.ParentId, page.SortOrder, DocumentOf(page)))],
            [.. allRedirects.Select(redirect => new RedirectExport(redirect.FromPath, redirect.ToPath, redirect.StatusCode, redirect.IsAutomatic))],
            [.. allMedia.Select(MediaOf)]);
    }

    private static DocumentExport<TDocument> DocumentOf<TDocument>(Publishing.PublishableEntity<TDocument> entity)
        where TDocument : class =>
        new(entity.Draft, entity.Published, entity.Revision, entity.PublishedAt, entity.PublishedBy);

    private MediaExport MediaOf(MediaAsset asset)
    {
        var files = asset.Widths.Select(width => mediaUrls.For(MediaKeys.ImageVariant(asset.Id, width)))
            .Prepend(mediaUrls.For(asset.OriginalKey))
            .ToList();
        return new MediaExport(
            asset.Id, asset.Kind, asset.FileName, asset.ContentType, asset.Size, asset.Width, asset.Height,
            asset.FocalX, asset.FocalY, asset.Alt, mediaUrls.Primary(asset), files);
    }
}
