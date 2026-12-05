using Brickhouse.Domain.Search;

namespace Brickhouse.Domain.Tests.Fixtures;

/// <summary>Keeps every batch of paths the domain asked search engines to crawl again.</summary>
public sealed class RecordingSearchEngineNotifier : ISearchEngineNotifier
{
    public List<IReadOnlyList<string>> Batches { get; } = [];

    public IEnumerable<string> Paths => Batches.SelectMany(batch => batch);

    public void Notify(IEnumerable<string> paths) => Batches.Add([.. paths]);
}
