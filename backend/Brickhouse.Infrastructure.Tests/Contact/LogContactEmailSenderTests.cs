using AwesomeAssertions;
using Brickhouse.Infrastructure.Contact;
using Microsoft.Extensions.Logging;

namespace Brickhouse.Infrastructure.Tests.Contact;

public class LogContactEmailSenderTests
{
    [Fact]
    public async Task SendAsync_LogsTheRequestIdOnlyAndSucceeds()
    {
        var logger = new TestLogger<LogContactEmailSender>();
        var harness = new GraphSenderHarness();
        var request = harness.Request;

        var result = await new LogContactEmailSender(logger).SendAsync(harness.AutoReply, CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        result.StatusCode.Should().BeNull();
        result.ResponseText.Should().Be(LogContactEmailSender.ResponseText);
        var entry = logger.Entries.Should().ContainSingle().Subject;
        entry.Level.Should().Be(LogLevel.Information);
        entry.Message.Should().Contain($"AutoReply e-mail of contact request {request.Id} was delivered");
        entry.Everything.Should().NotContain("Bedankt");
        foreach (var value in GraphSenderHarness.PersonalValues)
        {
            entry.Everything.Should().NotContainEquivalentOf(value);
        }
    }
}
