using System.Text.RegularExpressions;

namespace Brickhouse.Domain.Media;

/// <summary>Object names derived from an editor's file name: safe in a URL and in every store.</summary>
public static partial class MediaFileNames
{
    private const int MaxStemLength = 80;
    private const string Fallback = "file";

    public static string ForStorage(string fileName, string extension)
    {
        var stem = Path.GetFileNameWithoutExtension(fileName).ToLowerInvariant();
        var safe = UnsafeCharacters().Replace(stem, "-").Trim('-');
        if (safe.Length > MaxStemLength)
        {
            safe = safe[..MaxStemLength].TrimEnd('-');
        }

        return $"{(safe.Length == 0 ? Fallback : safe)}.{extension}";
    }

    [GeneratedRegex("[^a-z0-9_-]+")]
    private static partial Regex UnsafeCharacters();
}
