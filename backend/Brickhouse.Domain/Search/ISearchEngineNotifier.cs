namespace Brickhouse.Domain.Search;

/// <summary>
/// Tells search engines that the content at some site paths changed, so they crawl them again soon. Called
/// after a page is published (now or on schedule) or deleted.
/// </summary>
/// <remarks>
/// Fire and forget: an implementation returns at once, never throws and never fails the edit that called
/// it. Delivery is best effort; the sitemap remains the record of what exists.
/// </remarks>
public interface ISearchEngineNotifier
{
    /// <summary>Queues site-relative paths such as <c>/</c> or <c>/en/about</c>; duplicates are fine.</summary>
    void Notify(IEnumerable<string> paths);
}

/// <summary>The notifier when no search engine is to be told: it does nothing.</summary>
public sealed class NoSearchEngineNotifier : ISearchEngineNotifier
{
    public void Notify(IEnumerable<string> paths)
    {
    }
}
