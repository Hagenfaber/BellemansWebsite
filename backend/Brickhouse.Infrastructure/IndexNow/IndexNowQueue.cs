using System.Threading.Channels;
using Brickhouse.Domain.Search;

namespace Brickhouse.Infrastructure.IndexNow;

/// <summary>
/// The <see cref="ISearchEngineNotifier"/> when IndexNow is enabled: an in-memory queue of changed paths that
/// the Admin API's submission job empties. <see cref="Notify"/> never blocks or throws.
/// </summary>
/// <remarks>
/// Not durable: paths still queued when the host stops are lost. Search engines then learn about the change
/// from the sitemap on their next visit.
/// </remarks>
public sealed class IndexNowQueue : ISearchEngineNotifier
{
    private readonly Channel<string> _paths = Channel.CreateUnbounded<string>(new UnboundedChannelOptions { SingleReader = true });

    public void Notify(IEnumerable<string> paths)
    {
        foreach (var path in paths)
        {
            _paths.Writer.TryWrite(path);
        }
    }

    /// <summary>Waits until a path is queued; false when the queue is closed.</summary>
    public ValueTask<bool> WaitAsync(CancellationToken cancellationToken) => _paths.Reader.WaitToReadAsync(cancellationToken);

    /// <summary>Takes every queued path, each once, in the order first queued.</summary>
    public IReadOnlyList<string> TakeAll()
    {
        var seen = new HashSet<string>(StringComparer.Ordinal);
        var paths = new List<string>();
        while (_paths.Reader.TryRead(out var path))
        {
            if (seen.Add(path))
            {
                paths.Add(path);
            }
        }

        return paths;
    }
}
