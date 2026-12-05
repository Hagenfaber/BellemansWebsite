using AwesomeAssertions;
using Brickhouse.Domain.Contact;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Brickhouse.Admin.Api.Tests.ContactRequests.Unit;

public sealed class ContactRequestDispatcherTests : IDisposable
{
    private static readonly string[] PersonalValues = ["Zelda", "Quixote", "zelda.quixote", "99 88 77", "Geheim"];

    private readonly ContactDeliveryHarness _harness = new();

    public void Dispose() => _harness.Dispose();

    [Fact]
    public async Task RunOnce_SendsEveryDueRequestAndSavesEachAttemptOnItsOwn()
    {
        var first = _harness.Requests.Add();
        var second = _harness.Requests.Add();

        await _harness.CreateDispatcher().RunOnceAsync(CancellationToken.None);

        _harness.Events.All.Should().Equal($"send {first.Id}", "save", $"send {second.Id}", "save");
        first.Notification.Status.Should().Be(ContactRequestStatus.Sent);
        second.Notification.Status.Should().Be(ContactRequestStatus.Sent);
    }

    [Fact]
    public async Task RunOnce_RequestWithAutoReply_SendsTheNotificationThenTheReplyEachSavedOnItsOwn()
    {
        _harness.Templates.AddAutoReply("nl", "Bedankt, {{name}}", "<p>Hey {{name}}</p>");
        var request = _harness.Requests.Add(withAutoReply: true);

        await _harness.CreateDispatcher().RunOnceAsync(CancellationToken.None);

        _harness.Events.All.Should().Equal($"send {request.Id}", "save", $"send AutoReply {request.Id}", "save");
        var reply = _harness.Sender.Sends[1].Email;
        reply.Kind.Should().Be(ContactEmailKind.AutoReply);
        reply.Subject.Should().Be("Bedankt, Zelda Quixote");
        reply.To!.Address.Should().Be("zelda.quixote@example.com");
        _harness.Sender.Sends[0].Email.ReplyTo!.Address.Should().Be("zelda.quixote@example.com");
        request.Notification.Status.Should().Be(ContactRequestStatus.Sent);
        request.AutoReply!.Status.Should().Be(ContactRequestStatus.Sent);
        _harness.DispatcherLog.Entries.Select(entry => entry.Values["ContactEmailKind"])
            .Should().Equal(ContactEmailKind.Notification, ContactEmailKind.AutoReply);
        AssertNoPersonalDataLogged();
    }

    [Fact]
    public async Task RunOnce_AutoReplyFailing_RetriesOnItsOwnSchedule()
    {
        _harness.Templates.AddAutoReply("nl", "Bedankt", "<p>Bedankt</p>");
        var request = _harness.Requests.Add(withAutoReply: true);
        _harness.Sender.Answer = email => email.Kind == ContactEmailKind.AutoReply
            ? ContactDeliveryResult.Transient(503, "ServiceNotAvailable", TimeSpan.Zero)
            : ContactDeliveryResult.Success(202, "Accepted", TimeSpan.Zero);
        var dispatcher = _harness.CreateDispatcher();

        await dispatcher.RunOnceAsync(CancellationToken.None);
        _harness.Time.Advance(TimeSpan.FromMinutes(1));
        await dispatcher.RunOnceAsync(CancellationToken.None);

        _harness.Sender.Sends.Select(send => send.Email.Kind)
            .Should().Equal(ContactEmailKind.Notification, ContactEmailKind.AutoReply, ContactEmailKind.AutoReply);
        request.Notification.Attempts.Should().Be(1);
        request.AutoReply!.Attempts.Should().Be(2);
        request.AutoReply.NextAttemptAt.Should().Be(ContactDeliveryHarness.Start.UtcDateTime.AddMinutes(1).AddMinutes(5));
    }

    [Fact]
    public async Task RunOnce_SpacesTheTwoEmailsOfARequestBySendSpacing()
    {
        using var harness = new ContactDeliveryHarness(sendSpacingMilliseconds: 1000);
        harness.Templates.AddAutoReply("nl", "Bedankt", "<p>Bedankt</p>");
        harness.Requests.Add(withAutoReply: true);

        var run = harness.CreateDispatcher().RunOnceAsync(CancellationToken.None);
        await harness.Sender.WaitForSendAsync();
        await Task.Delay(100);
        harness.Sender.Sends.Should().HaveCount(1);
        harness.Time.Advance(TimeSpan.FromSeconds(1));
        await run.WaitAsync(TimeSpan.FromSeconds(5));

        harness.Sender.Sends.Select(send => send.Email.Kind).Should().Equal(ContactEmailKind.Notification, ContactEmailKind.AutoReply);
    }

    [Fact]
    public async Task RunOnce_SpacesSendsBySendSpacing()
    {
        using var harness = new ContactDeliveryHarness(sendSpacingMilliseconds: 1000);
        harness.Requests.Add();
        harness.Requests.Add();

        var run = harness.CreateDispatcher().RunOnceAsync(CancellationToken.None);
        await harness.Sender.WaitForSendAsync();
        harness.Time.Advance(TimeSpan.FromMilliseconds(999));
        await Task.Delay(100);
        harness.Sender.Sends.Should().HaveCount(1);
        harness.Time.Advance(TimeSpan.FromMilliseconds(1));
        await run.WaitAsync(TimeSpan.FromSeconds(5));

        harness.Sender.Sends.Should().HaveCount(2);
        (harness.Sender.Sends[1].At - harness.Sender.Sends[0].At).Should().Be(TimeSpan.FromSeconds(1));
    }

    [Fact]
    public async Task RunOnce_KeepsTheSpacingAcrossRuns()
    {
        using var harness = new ContactDeliveryHarness(sendSpacingMilliseconds: 1000);
        var dispatcher = harness.CreateDispatcher();
        harness.Requests.Add();
        await dispatcher.RunOnceAsync(CancellationToken.None);
        harness.Time.Advance(TimeSpan.FromMilliseconds(400));
        harness.Requests.Add(createdAt: harness.Time.GetUtcNow().UtcDateTime);

        var run = dispatcher.RunOnceAsync(CancellationToken.None);
        await Task.Delay(100);
        harness.Sender.Sends.Should().HaveCount(1);
        harness.Time.Advance(TimeSpan.FromMilliseconds(600));
        await run.WaitAsync(TimeSpan.FromSeconds(5));

        (harness.Sender.Sends[1].At - harness.Sender.Sends[0].At).Should().Be(TimeSpan.FromSeconds(1));
    }

    [Fact]
    public async Task RunOnce_TransientFailure_RetriesOnTheScheduleOnly()
    {
        var request = _harness.Requests.Add();
        _harness.Sender.Answer = _ => ContactDeliveryResult.Transient(503, "ServiceNotAvailable", TimeSpan.FromMilliseconds(30));
        var dispatcher = _harness.CreateDispatcher();

        await dispatcher.RunOnceAsync(CancellationToken.None);
        _harness.Time.Advance(TimeSpan.FromSeconds(59));
        await dispatcher.RunOnceAsync(CancellationToken.None);
        _harness.Time.Advance(TimeSpan.FromSeconds(1));
        await dispatcher.RunOnceAsync(CancellationToken.None);

        _harness.Sender.Sends.Select(send => send.At - ContactDeliveryHarness.Start)
            .Should().Equal(TimeSpan.Zero, TimeSpan.FromMinutes(1));
        request.Notification.Attempts.Should().Be(2);
        request.Notification.NextAttemptAt.Should().Be(ContactDeliveryHarness.Start.UtcDateTime.AddMinutes(1).AddMinutes(5));
    }

    [Fact]
    public async Task RunOnce_Success_LogsTheAttemptAtInformation()
    {
        var request = _harness.Requests.Add();

        await _harness.CreateDispatcher().RunOnceAsync(CancellationToken.None);

        var entry = _harness.DispatcherLog.Entries.Should().ContainSingle().Subject;
        entry.Level.Should().Be(LogLevel.Information);
        entry.Values["ContactRequestId"].Should().Be(request.Id);
        entry.Values["AttemptNumber"].Should().Be(1);
        entry.Values["StatusCode"].Should().Be(202);
        entry.Values["DurationMs"].Should().Be(40);
        entry.Values["ResponseText"].Should().Be("Accepted");
        AssertNoPersonalDataLogged();
    }

    [Fact]
    public async Task RunOnce_TransientFailure_LogsAWarningWithTheErrorKindAndNextAttempt()
    {
        _harness.Requests.Add();
        _harness.Sender.Answer = _ => ContactDeliveryResult.Transient(null, "Microsoft did not answer within 15 s.", TimeSpan.FromSeconds(15));

        await _harness.CreateDispatcher().RunOnceAsync(CancellationToken.None);

        var entry = _harness.DispatcherLog.Entries.Should().ContainSingle().Subject;
        entry.Level.Should().Be(LogLevel.Warning);
        entry.Values["ErrorKind"].Should().Be(ContactDeliveryErrorKind.Transient);
        entry.Values["StatusCode"].Should().BeNull();
        entry.Values["NextAttemptAt"].Should().Be(ContactDeliveryHarness.Start.UtcDateTime.AddMinutes(1));
        AssertNoPersonalDataLogged();
    }

    [Fact]
    public async Task RunOnce_PermanentFailure_LogsAWarningAndAnErrorWithoutPersonalData()
    {
        var request = _harness.Requests.Add();
        _harness.Sender.Answer = _ => ContactDeliveryResult.Permanent(
            400, "ErrorInvalidRecipients: zelda.quixote@example.com (Zelda Quixote) is not valid.", TimeSpan.FromMilliseconds(50));

        await _harness.CreateDispatcher().RunOnceAsync(CancellationToken.None);

        request.Notification.Status.Should().Be(ContactRequestStatus.Failed);
        _harness.DispatcherLog.Entries.Select(entry => entry.Level).Should().Equal(LogLevel.Warning, LogLevel.Error);
        _harness.DispatcherLog.Entries[1].Values["ResponseText"].Should().Be("ErrorInvalidRecipients: [redacted] ([redacted]) is not valid.");
        AssertNoPersonalDataLogged();
    }

    [Fact]
    public async Task RunOnce_SaveFails_LogsAndGoesOnWithTheNextRequest()
    {
        _harness.Requests.Add();
        _harness.Requests.Add();
        _harness.SaveFailure = new DbUpdateConcurrencyException("The row was deleted.");

        await _harness.CreateDispatcher().RunOnceAsync(CancellationToken.None);

        _harness.Sender.Sends.Should().HaveCount(2);
        _harness.DispatcherLog.Entries.Count(entry => entry.Message.Contains("was not saved")).Should().Be(2);
    }

    [Fact]
    public async Task RunOnce_NothingDue_SendsNothing()
    {
        var request = _harness.Requests.Add();
        request.RecordAttempt(ContactEmailKind.Notification, ContactDeliveryResult.Permanent(403, "ErrorAccessDenied", TimeSpan.Zero), ContactDeliveryHarness.Start.UtcDateTime);

        await _harness.CreateDispatcher().RunOnceAsync(CancellationToken.None);

        _harness.Sender.Sends.Should().BeEmpty();
        _harness.Events.All.Should().BeEmpty();
    }

    [Fact]
    public async Task StartAsync_RunsTheStartupCheck()
    {
        var dispatcher = _harness.CreateDispatcher();

        await dispatcher.StartAsync(CancellationToken.None);
        await dispatcher.StopAsync(CancellationToken.None);

        _harness.StartupLog.Entries.Should().ContainSingle(entry => entry.Message.Contains("Log sender"));
    }

    private void AssertNoPersonalDataLogged()
    {
        foreach (var entry in _harness.DispatcherLog.Entries)
        {
            foreach (var value in PersonalValues)
            {
                entry.Everything.Should().NotContainEquivalentOf(value);
            }
        }
    }
}
