using System.Text.RegularExpressions;

namespace Brickhouse.Domain.Documents;

/// <summary>A page slug: one lowercase path segment of letters, digits and single hyphens.</summary>
public static partial class Slugs
{
    public const int MaxLength = 100;

    public static bool IsValid(string? slug) => slug is { Length: > 0 and <= MaxLength } && SlugPattern().IsMatch(slug);

    /// <summary>A slug derived from a title: lowercase, accents removed, runs of other characters as one hyphen.</summary>
    public static string FromTitle(string title)
    {
        var decomposed = title.Normalize(System.Text.NormalizationForm.FormD);
        var ascii = new string([.. decomposed.Where(character =>
            System.Globalization.CharUnicodeInfo.GetUnicodeCategory(character)
                != System.Globalization.UnicodeCategory.NonSpacingMark)]);
        var slug = NonSlugCharacters().Replace(ascii.ToLowerInvariant(), "-").Trim('-');
        return slug.Length > MaxLength ? slug[..MaxLength].TrimEnd('-') : slug;
    }

    [GeneratedRegex("^[a-z0-9]+(-[a-z0-9]+)*$")]
    private static partial Regex SlugPattern();

    [GeneratedRegex("[^a-z0-9]+")]
    private static partial Regex NonSlugCharacters();
}
