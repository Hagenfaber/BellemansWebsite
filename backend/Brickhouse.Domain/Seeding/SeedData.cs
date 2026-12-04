using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Media;

namespace Brickhouse.Domain.Seeding;

/// <summary>What the seed files declare: <c>languages.json</c>, <c>pages.json</c> and <c>media.json</c>.</summary>
public sealed record SeedData(
    IReadOnlyList<LanguageSeed> Languages,
    GlobalsDocument? Globals,
    IReadOnlyList<PageSeed> Pages,
    IReadOnlyList<MediaSeed> Media);

public sealed record LanguageSeed(string Code, string Name, bool IsDefault, bool IsPublished);

public sealed record PageSeed(Guid Id, bool IsHome, int SortOrder, PageDocument Document);

/// <param name="Id">The id the seeded documents refer to.</param>
/// <param name="Kind">Image or video.</param>
/// <param name="File">The path under <c>Seed/media/</c>.</param>
/// <param name="FocalX">0–1 from the left.</param>
/// <param name="FocalY">0–1 from the top.</param>
/// <param name="Alt">Default alt text per language code.</param>
public sealed record MediaSeed(
    Guid Id, MediaKind Kind, string File, double FocalX, double FocalY, IReadOnlyDictionary<string, string> Alt);

/// <summary>The media files that come with the seed.</summary>
public interface ISeedFiles
{
    /// <summary>The file at <paramref name="relativePath"/> under <c>Seed/media/</c>, or null when it is missing.</summary>
    Stream? Open(string relativePath);
}
