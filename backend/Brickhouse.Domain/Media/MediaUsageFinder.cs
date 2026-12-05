using System.Text.Json;
using Brickhouse.Domain.ContentModel;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Globals;
using Brickhouse.Domain.Languages;
using Brickhouse.Domain.Pages;

namespace Brickhouse.Domain.Media;

/// <summary>Where a media file is used: a field of a section, a page's social image, a post's cover image, or a global field.</summary>
/// <param name="MediaId">The file.</param>
/// <param name="TargetType"><c>page</c> or <c>globals</c>.</param>
/// <param name="TargetId">The page; null for the globals.</param>
/// <param name="TargetLabel">The page's label, or <c>Globals</c>.</param>
/// <param name="SectionId">The section; null outside sections.</param>
/// <param name="SectionLabel">The section type's label; null outside sections.</param>
/// <param name="Field">The field, such as <c>image</c>, <c>videos.video</c>, <c>ogImage</c> or <c>post.coverImage</c>.</param>
/// <param name="Document"><c>draft</c> or <c>published</c>.</param>
public sealed record MediaUsage(
    Guid MediaId, string TargetType, Guid? TargetId, string TargetLabel,
    Guid? SectionId, string? SectionLabel, string Field, string Document);

/// <summary>
/// Finds media references in every current draft, every published document and the globals, by
/// walking the image and video fields the section library declares.
/// </summary>
public sealed class MediaUsageFinder(
    IPageRepository pages, IGlobalsRepository globals, ILanguageRepository languages, ContentModelProvider contentModel)
{
    public const string PageTarget = "page";
    public const string GlobalsTarget = "globals";
    public const string GlobalsLabel = "Globals";
    public const string DraftDocument = "draft";
    public const string PublishedDocument = "published";
    private const string OgImageField = "ogImage";
    private const string CoverImageField = "post.coverImage";

    public async Task<IReadOnlyList<MediaUsage>> FindAllAsync(CancellationToken cancellationToken)
    {
        var allLanguages = await languages.GetAllNonTrackingAsync(cancellationToken);
        var defaultLanguage = allLanguages.Find(language => language.IsDefault)?.Code ?? string.Empty;
        var allPages = await pages.ListNonTrackingAsync(cancellationToken);
        var siteGlobals = await globals.GetNonTrackingAsync(SiteGlobals.SingletonId, cancellationToken);

        var usages = allPages.SelectMany(page => UsagesOf(page, defaultLanguage)).ToList();
        if (siteGlobals is not null)
        {
            usages.AddRange(UsagesOf(siteGlobals));
        }

        return [.. usages.Distinct()];
    }

    public async Task<IReadOnlyList<MediaUsage>> FindAsync(Guid mediaId, CancellationToken cancellationToken)
    {
        var usages = await FindAllAsync(cancellationToken);
        return [.. usages.Where(usage => usage.MediaId == mediaId)];
    }

    private IEnumerable<MediaUsage> UsagesOf(Page page, string defaultLanguage)
    {
        var label = PageLabels.For(page.Draft, page.IsHome, defaultLanguage);
        var draft = UsagesOf(page.Draft, page.Id, label, DraftDocument);
        return page.Published is null ? draft : draft.Concat(UsagesOf(page.Published, page.Id, label, PublishedDocument));
    }

    private IEnumerable<MediaUsage> UsagesOf(PageDocument document, Guid pageId, string label, string documentState)
    {
        foreach (var image in document.Localized.Values.Select(localization => localization.OgImage).OfType<ImageReference>())
        {
            yield return new MediaUsage(image.MediaId, PageTarget, pageId, label, null, null, OgImageField, documentState);
        }

        if (document.Post?.CoverImage is { } cover)
        {
            yield return new MediaUsage(cover.MediaId, PageTarget, pageId, label, null, null, CoverImageField, documentState);
        }

        foreach (var section in document.Sections)
        {
            var sectionType = contentModel.Definition.FindSectionType(section.Type);
            if (sectionType is null)
            {
                continue;
            }

            foreach (var (mediaId, field) in References(section.Values, sectionType.Fields, prefix: string.Empty))
            {
                yield return new MediaUsage(mediaId, PageTarget, pageId, label, section.Id, sectionType.Label, field, documentState);
            }
        }
    }

    private IEnumerable<MediaUsage> UsagesOf(SiteGlobals siteGlobals)
    {
        var fields = contentModel.Definition.Globals.Fields;
        var draft = References(siteGlobals.Draft.Values, fields, string.Empty)
            .Select(reference => GlobalsUsage(reference, DraftDocument));
        var published = siteGlobals.Published is null
            ? []
            : References(siteGlobals.Published.Values, fields, string.Empty).Select(reference => GlobalsUsage(reference, PublishedDocument));
        return draft.Concat(published);
    }

    private static MediaUsage GlobalsUsage((Guid MediaId, string Field) reference, string documentState) =>
        new(reference.MediaId, GlobalsTarget, null, GlobalsLabel, null, null, reference.Field, documentState);

    /// <summary>Every media id in <paramref name="values"/>, with the field (dotted for list items) it sits in.</summary>
    public static IEnumerable<(Guid MediaId, string Field)> References(
        JsonElement values, IReadOnlyList<FieldDefinition> fields, string prefix)
    {
        foreach (var field in fields)
        {
            var value = JsonValues.PropertyOrUndefined(values, field.Name);
            var name = $"{prefix}{field.Name}";
            var found = field.Kind switch
            {
                FieldKind.Image or FieldKind.Video => MediaIdsIn(value, field.IsTranslatable).Select(id => (id, name)),
                FieldKind.List => ItemValues(value).SelectMany(item => References(item, field.Fields, $"{name}.")),
                _ => [],
            };

            foreach (var reference in found)
            {
                yield return reference;
            }
        }
    }

    private static IEnumerable<Guid> MediaIdsIn(JsonElement value, bool translatable)
    {
        var candidates = translatable && value.ValueKind == JsonValueKind.Object
            ? value.EnumerateObject().Select(entry => entry.Value)
            : [value];
        foreach (var candidate in candidates)
        {
            if (JsonValues.TryGetGuid(candidate, "mediaId", out var mediaId))
            {
                yield return mediaId;
            }
        }
    }

    private static IEnumerable<JsonElement> ItemValues(JsonElement list) =>
        list.ValueKind == JsonValueKind.Array
            ? list.EnumerateArray().Select(item => JsonValues.PropertyOrUndefined(item, "values"))
            : [];
}
