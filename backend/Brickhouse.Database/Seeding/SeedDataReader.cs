using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Redirects;
using Brickhouse.Domain.Seeding;
using Microsoft.Extensions.Logging;

namespace Brickhouse.Database.Seeding;

/// <summary>
/// Reads the seed files into <see cref="SeedData"/>, in the document format. A missing file logs a
/// warning and seeds nothing from it; malformed JSON throws, so a broken seed fails startup.
/// </summary>
public static class SeedDataReader
{
    public static SeedData Read(ISeedDataSource source, ILogger logger)
    {
        var languages = ReadFile<LanguagesFile>(source.OpenLanguages(), "languages.json", logger);
        var pages = ReadFile<PagesFile>(source.OpenPages(), "pages.json", logger);
        var media = ReadFile<MediaFile>(source.OpenMedia(), "media.json", logger);

        return new SeedData(
            [.. (languages?.Languages ?? []).Select(item => new LanguageSeed(item.Code ?? string.Empty, item.Name ?? string.Empty, item.IsDefault, item.IsPublished))],
            pages?.Globals,
            [.. (pages?.Pages ?? []).Select(item => new PageSeed(item.Id, item.IsHome, item.SortOrder, item.Document ?? new PageDocument(), item.Kind, item.ParentId))],
            [.. (media?.Media ?? []).Select(ToSeed)])
        {
            Redirects = [.. (pages?.Redirects ?? []).Select(ToSeed)],
        };
    }

    private static T? ReadFile<T>(Stream? stream, string name, ILogger logger)
        where T : class
    {
        using (stream)
        {
            if (stream is null)
            {
                logger.LogWarning("The seed file {SeedFile} is missing; nothing is seeded from it.", name);
                return null;
            }

            return DocumentJson.Deserialize<T>(stream);
        }
    }

    private static MediaSeed ToSeed(MediaItem item) =>
        new(
            item.Id,
            item.Kind,
            item.File ?? string.Empty,
            item.FocalX ?? MediaAsset.DefaultFocal,
            item.FocalY ?? MediaAsset.DefaultFocal,
            (item.Alt ?? []).Where(entry => entry.Value is not null).ToDictionary(entry => entry.Key, entry => entry.Value!));

    private static RedirectRule ToSeed(RedirectItem item) =>
        new(item.FromPath ?? string.Empty, item.ToPath ?? string.Empty, item.StatusCode ?? Redirect.Permanent);

    private sealed record LanguagesFile(List<LanguageItem>? Languages);

    private sealed record LanguageItem(string? Code, string? Name, bool IsDefault, bool IsPublished);

    private sealed record PagesFile(GlobalsDocument? Globals, List<PageItem>? Pages, List<RedirectItem>? Redirects);

    private sealed record PageItem(Guid Id, bool IsHome, int SortOrder, PageDocument? Document, PageKind Kind, Guid? ParentId);

    /// <param name="StatusCode">301 (the default) or 302.</param>
    private sealed record RedirectItem(string? FromPath, string? ToPath, int? StatusCode);

    private sealed record MediaFile(List<MediaItem>? Media);

    private sealed record MediaItem(
        Guid Id, MediaKind Kind, string? File, double? FocalX, double? FocalY, Dictionary<string, string?>? Alt);
}
