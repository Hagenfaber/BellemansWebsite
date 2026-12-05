using AwesomeAssertions;
using Brickhouse.Infrastructure.IndexNow;

namespace Brickhouse.Infrastructure.Tests.IndexNow;

public class IndexNowQueueTests
{
    [Fact]
    public void TakeAll_ReturnsEveryPathOnceInTheOrderFirstQueued()
    {
        var queue = new IndexNowQueue();
        queue.Notify(["/over", "/en/about"]);
        queue.Notify(["/", "/over"]);

        queue.TakeAll().Should().Equal("/over", "/en/about", "/");
        queue.TakeAll().Should().BeEmpty();
    }

    [Fact]
    public async Task WaitAsync_CompletesOncePathsAreQueued()
    {
        var queue = new IndexNowQueue();
        var waiting = queue.WaitAsync(CancellationToken.None).AsTask();

        waiting.IsCompleted.Should().BeFalse();
        queue.Notify(["/"]);

        (await waiting).Should().BeTrue();
    }
}
