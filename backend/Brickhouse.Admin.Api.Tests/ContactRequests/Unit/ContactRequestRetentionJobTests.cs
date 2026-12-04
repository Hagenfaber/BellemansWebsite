using AwesomeAssertions;
using Microsoft.Extensions.Logging;

namespace Brickhouse.Admin.Api.Tests.ContactRequests.Unit;

public sealed class ContactRequestRetentionJobTests : IDisposable
{
    private readonly ContactDeliveryHarness _harness = new();

    public void Dispose() => _harness.Dispose();

    [Fact]
    public async Task RunOnce_DeletesRequestsOlderThanTheRetentionPeriod()
    {
        var now = ContactDeliveryHarness.Start.UtcDateTime;
        var kept = _harness.Requests.Add(createdAt: now.AddDays(-90));
        _harness.Requests.Add(createdAt: now.AddDays(-91));

        await _harness.CreateRetentionJob().RunOnceAsync(CancellationToken.None);

        _harness.Requests.PurgeCutoffs.Should().Equal(now.AddDays(-90));
        _harness.Requests.Items.Should().Equal(kept);
        var entry = _harness.RetentionLog.Entries.Should().ContainSingle().Subject;
        entry.Level.Should().Be(LogLevel.Information);
        entry.Values["Count"].Should().Be(1);
    }

    [Fact]
    public async Task RunOnce_NothingToDelete_LogsNothing()
    {
        _harness.Requests.Add();

        await _harness.CreateRetentionJob().RunOnceAsync(CancellationToken.None);

        _harness.Requests.Items.Should().HaveCount(1);
        _harness.RetentionLog.Entries.Should().BeEmpty();
    }
}
