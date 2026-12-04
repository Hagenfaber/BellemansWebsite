using AwesomeAssertions;
using Brickhouse.Infrastructure.Contact;
using Microsoft.Extensions.Logging;

namespace Brickhouse.Infrastructure.Tests.Contact;

public class LogContactNotificationSenderTests
{
    [Fact]
    public async Task SendAsync_LogsTheRequestIdOnlyAndSucceeds()
    {
        var logger = new TestLogger<LogContactNotificationSender>();
        var request = new GraphSenderHarness().Request;

        var result = await new LogContactNotificationSender(logger).SendAsync(request, CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        result.StatusCode.Should().BeNull();
        result.ResponseText.Should().Be(LogContactNotificationSender.ResponseText);
        var entry = logger.Entries.Should().ContainSingle().Subject;
        entry.Level.Should().Be(LogLevel.Information);
        entry.Message.Should().Contain($"{request.Id} was delivered");
        foreach (var value in GraphSenderHarness.PersonalValues)
        {
            entry.Everything.Should().NotContainEquivalentOf(value);
        }
    }
}
