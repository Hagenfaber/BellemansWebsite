namespace Brickhouse.Infrastructure.IndexNow;

/// <summary>
/// What to check when IndexNow refuses a submission, logged next to the status code. docs/search-engines.md
/// has the same table.
/// </summary>
internal static class IndexNowStatusHints
{
    private const string General = "Check the IndexNow settings against docs/search-engines.md.";

    private const string ServerError =
        "The IndexNow service has a problem; nothing is retried, and search engines still find the change through the sitemap.";

    private static readonly Dictionary<int, string> Hints = new()
    {
        [400] = "IndexNow found the submission malformed: check IndexNow:SiteUrl and IndexNow:KeyPath.",
        [403] = "The key is not valid: the website does not serve the key file at the keyLocation, or the file does not hold IndexNow:Key. Check that the website has INDEXNOW_KEY set to the same key.",
        [422] = "The URLs do not belong to the host of IndexNow:SiteUrl, or the keyLocation is on another host.",
        [429] = "IndexNow throttles the site (too many requests, possibly seen as spam): raise IndexNow:BatchDelay.",
    };

    /// <summary>The hint for an HTTP status IndexNow answered with.</summary>
    public static string For(int statusCode)
    {
        if (Hints.TryGetValue(statusCode, out var hint))
        {
            return hint;
        }

        return statusCode >= 500 ? ServerError : General;
    }
}
