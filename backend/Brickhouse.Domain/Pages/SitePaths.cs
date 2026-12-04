using System.Text.RegularExpressions;
using JV.ResultUtilities;
using JV.ResultUtilities.ValidationMessage;

namespace Brickhouse.Domain.Pages;

/// <summary>
/// Site-relative paths. The default language has no prefix (<c>/</c>, <c>/over</c>); every other
/// language is prefixed with its code (<c>/en</c>, <c>/en/over</c>).
/// </summary>
public static partial class SitePaths
{
    public const string Root = "/";
    public const int MaxLength = 500;

    public static string For(string language, string slug, string defaultLanguage)
    {
        var prefix = language == defaultLanguage ? string.Empty : $"/{language}";
        if (slug.Length == 0)
        {
            return prefix.Length == 0 ? Root : prefix;
        }

        return $"{prefix}/{slug}";
    }

    /// <summary>
    /// The canonical form used for redirects and lookups: a leading slash, no query or fragment, no
    /// repeated or trailing slashes, lowercase. A full URL is reduced to its path.
    /// </summary>
    public static Result<string> Normalize(string? path, ValidationKeyDefinition invalid)
    {
        if (string.IsNullOrWhiteSpace(path))
        {
            return Result.Error(invalid);
        }

        var candidate = PathOf(path.Trim());
        if (candidate.Length > MaxLength || candidate.Any(character => char.IsWhiteSpace(character) || char.IsControl(character)))
        {
            return Result.Error(invalid);
        }

        var collapsed = RepeatedSlashes().Replace("/" + candidate, "/").ToLowerInvariant();
        return collapsed.Length > 1 ? collapsed.TrimEnd('/') : Root;
    }

    /// <summary>The non-empty segments of a normalised path.</summary>
    public static IReadOnlyList<string> Segments(string normalizedPath) =>
        normalizedPath.Split('/', StringSplitOptions.RemoveEmptyEntries);

    private static string PathOf(string value)
    {
        if (Uri.TryCreate(value, UriKind.Absolute, out var uri) && uri.Scheme is "http" or "https")
        {
            return uri.AbsolutePath;
        }

        var end = value.IndexOfAny(['?', '#']);
        return end >= 0 ? value[..end] : value;
    }

    [GeneratedRegex("/{2,}")]
    private static partial Regex RepeatedSlashes();
}
