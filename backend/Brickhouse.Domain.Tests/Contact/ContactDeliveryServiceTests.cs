using AwesomeAssertions;
using Brickhouse.Domain.Contact;
using Brickhouse.Domain.Tests.Fixtures;
using Microsoft.Extensions.Time.Testing;
using Moq;

namespace Brickhouse.Domain.Tests.Contact;

public class ContactDeliveryServiceTests
{
    private readonly InMemoryContactRequestRepository _repository = new();
    private readonly InMemoryContactEmailTemplateRepository _templates = new();
    private readonly Mock<IContactEmailSender> _sender = new();
    private readonly FakeTimeProvider _time = new(new DateTimeOffset(DomainFixtures.Now));
    private readonly ContactDeliveryService _sut;

    public ContactDeliveryServiceTests()
    {
        _sut = new ContactDeliveryService(_repository, new ContactEmailComposer(_templates), _sender.Object, _time);
    }

    [Fact]
    public async Task ListDueAsync_ReturnsOnlyPendingRequestsWhoseTimeHasCome()
    {
        var due = Arrange(ContactFixtures.Request());
        var later = Arrange(ContactFixtures.Request());
        later.RecordAttempt(ContactEmailKind.Notification, ContactFixtures.Transient(), DomainFixtures.Now);
        Arrange(ContactFixtures.FailedRequest());

        var ids = await _sut.ListDueAsync(10, CancellationToken.None);

        ids.Should().Equal(Notification(due));
    }

    [Fact]
    public async Task DispatchAsync_Success_RecordsTheAttemptAndMarksSent()
    {
        var request = Arrange(ContactFixtures.Request());
        Returns(ContactDeliveryResult.Success(202, "Accepted", TimeSpan.FromMilliseconds(250)));

        var outcome = await _sut.DispatchAsync(Notification(request), CancellationToken.None);

        outcome.Should().NotBeNull();
        outcome!.RequestId.Should().Be(request.Id);
        outcome.AttemptNumber.Should().Be(1);
        outcome.Status.Should().Be(ContactRequestStatus.Sent);
        outcome.BecameFailed.Should().BeFalse();
        outcome.Attempt.DurationMs.Should().Be(250);
        request.DeliveryAttempts.Should().ContainSingle();
    }

    [Fact]
    public async Task DispatchAsync_PermanentFailure_ReportsTheRequestAsFailed()
    {
        var request = Arrange(ContactFixtures.Request());
        Returns(ContactDeliveryResult.Permanent(404, "ErrorInvalidUser", TimeSpan.Zero));

        var outcome = await _sut.DispatchAsync(Notification(request), CancellationToken.None);

        outcome!.BecameFailed.Should().BeTrue();
        outcome.NextAttemptAt.Should().BeNull();
    }

    [Fact]
    public async Task DispatchAsync_TransientFailure_SchedulesTheNextAttempt()
    {
        var request = Arrange(ContactFixtures.Request());
        Returns(ContactFixtures.Transient());

        var outcome = await _sut.DispatchAsync(Notification(request), CancellationToken.None);

        outcome!.Status.Should().Be(ContactRequestStatus.Pending);
        outcome.NextAttemptAt.Should().Be(DomainFixtures.Now.AddMinutes(1));
    }

    [Fact]
    public async Task DispatchAsync_ProviderTextWithTheVisitorsDetails_IsRedacted()
    {
        var request = Arrange(ContactFixtures.Request());
        Returns(ContactDeliveryResult.Permanent(400, "Reply-To jan.peeters@example.com is invalid", TimeSpan.Zero));

        var outcome = await _sut.DispatchAsync(Notification(request), CancellationToken.None);

        outcome!.Attempt.ResponseText.Should().Be("Reply-To [redacted] is invalid");
        request.Notification.LastError.Should().NotContain("jan.peeters");
    }

    [Fact]
    public async Task DispatchAsync_SenderThrows_CountsAsATransientFailure()
    {
        var request = Arrange(ContactFixtures.Request());
        _sender.Setup(sender => sender.SendAsync(It.IsAny<ContactEmail>(), It.IsAny<CancellationToken>()))
            .ThrowsAsync(new InvalidOperationException("Boom"));

        var outcome = await _sut.DispatchAsync(Notification(request), CancellationToken.None);

        outcome!.Attempt.ErrorKind.Should().Be(ContactDeliveryErrorKind.Transient);
        outcome.Attempt.ResponseText.Should().Be("InvalidOperationException: Boom");
        outcome.Attempt.StatusCode.Should().BeNull();
        outcome.Status.Should().Be(ContactRequestStatus.Pending);
    }

    [Fact]
    public async Task DispatchAsync_Cancelled_PropagatesWithoutRecording()
    {
        var request = Arrange(ContactFixtures.Request());
        using var cancellation = new CancellationTokenSource();
        await cancellation.CancelAsync();
        _sender.Setup(sender => sender.SendAsync(It.IsAny<ContactEmail>(), It.IsAny<CancellationToken>()))
            .ThrowsAsync(new OperationCanceledException(cancellation.Token));

        var act = () => _sut.DispatchAsync(Notification(request), cancellation.Token);

        await act.Should().ThrowAsync<OperationCanceledException>();
        request.Notification.Attempts.Should().Be(0);
    }

    [Fact]
    public async Task DispatchAsync_DeletedOrNotDue_SendsNothing()
    {
        var notDue = Arrange(ContactFixtures.FailedRequest());

        var deleted = await _sut.DispatchAsync(new ContactDueDelivery(Guid.NewGuid(), ContactEmailKind.Notification), CancellationToken.None);
        var failed = await _sut.DispatchAsync(Notification(notDue), CancellationToken.None);

        deleted.Should().BeNull();
        failed.Should().BeNull();
        _sender.Verify(sender => sender.SendAsync(It.IsAny<ContactEmail>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task PurgeAsync_DeletesRequestsOlderThanTheRetentionPeriod()
    {
        var kept = Arrange(ContactFixtures.Request(createdAt: DomainFixtures.Now.AddDays(-90)));
        Arrange(ContactFixtures.Request(createdAt: DomainFixtures.Now.AddDays(-90).AddTicks(-1)));

        var deleted = await _sut.PurgeAsync(90, CancellationToken.None);

        deleted.Should().Be(1);
        _repository.PurgeCutoffs.Should().Equal(DomainFixtures.Now.AddDays(-90));
        _repository.Items.Should().Equal(kept);
    }

    [Fact]
    public async Task ListDueAsync_ListsEachDueEmailOfARequestNotificationFirst()
    {
        var request = Arrange(ContactFixtures.Request(withAutoReply: true));

        var due = await _sut.ListDueAsync(10, CancellationToken.None);

        due.Should().Equal(Notification(request), AutoReply(request));
    }

    [Fact]
    public async Task DispatchAsync_NotificationWithoutAStoredTemplate_SendsTheBuiltInOneWithReplyToTheVisitor()
    {
        var request = Arrange(ContactFixtures.Request());
        var sent = Capture();

        await _sut.DispatchAsync(Notification(request), CancellationToken.None);

        var email = sent.Should().ContainSingle().Subject;
        email.Kind.Should().Be(ContactEmailKind.Notification);
        email.Subject.Should().Be("Nieuw contactbericht van Jan Peeters");
        email.Html.Should().Contain("<strong>Naam:</strong> Jan Peeters");
        email.To.Should().BeNull("the configured recipients");
        email.ReplyTo.Should().Be(new ContactEmailAddress("jan.peeters@example.com", "Jan Peeters"));
        email.RequestId.Should().Be(request.Id);
    }

    [Fact]
    public async Task DispatchAsync_StoredNotification_IsRendered()
    {
        var request = Arrange(ContactFixtures.Request());
        _templates.Items.Add(ContactEmailTemplate.CreateNotification("Bericht van {{name}}", "<p>{{message}}</p>", DomainFixtures.Edit()).Value);
        var sent = Capture();

        await _sut.DispatchAsync(Notification(request), CancellationToken.None);

        sent.Single().Subject.Should().Be("Bericht van Jan Peeters");
        sent.Single().Html.Should().Be("<p>Ik wil graag een afspraak.</p>");
    }

    [Fact]
    public async Task DispatchAsync_AutoReply_RendersTheCurrentTemplateAndSendsItToTheVisitor()
    {
        var request = Arrange(ContactFixtures.Request(withAutoReply: true));
        _templates.AddAutoReply("nl", subject: "Bedankt, {{name}}", html: "<p>Hey {{ name }}</p>");
        var sent = Capture();

        var outcome = await _sut.DispatchAsync(AutoReply(request), CancellationToken.None);

        var email = sent.Should().ContainSingle().Subject;
        email.Kind.Should().Be(ContactEmailKind.AutoReply);
        email.Subject.Should().Be("Bedankt, Jan Peeters");
        email.Html.Should().Be("<p>Hey Jan Peeters</p>");
        email.To.Should().Be(new ContactEmailAddress("jan.peeters@example.com", "Jan Peeters"));
        email.ReplyTo.Should().BeNull();
        outcome!.Kind.Should().Be(ContactEmailKind.AutoReply);
        outcome.Attempt.Kind.Should().Be(ContactEmailKind.AutoReply);
        request.AutoReply!.Status.Should().Be(ContactRequestStatus.Sent);
        request.Notification.Status.Should().Be(ContactRequestStatus.Pending, "each e-mail is delivered on its own");
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task DispatchAsync_AutoReplyDisabledOrDeletedMeanwhile_FailsPermanentlyWithoutSending(bool deleted)
    {
        var request = Arrange(ContactFixtures.Request(withAutoReply: true));
        if (!deleted)
        {
            _templates.AddAutoReply("nl", enabled: false);
        }

        var outcome = await _sut.DispatchAsync(AutoReply(request), CancellationToken.None);

        outcome!.BecameFailed.Should().BeTrue();
        outcome.Attempt.ErrorKind.Should().Be(ContactDeliveryErrorKind.Permanent);
        request.AutoReply!.LastError.Should().Be("Not sent: the automatic reply in 'nl' was disabled or deleted after the message arrived.");
        _sender.Verify(sender => sender.SendAsync(It.IsAny<ContactEmail>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task DispatchAsync_AutoReplyTheRequestDoesNotGet_SendsNothing()
    {
        var request = Arrange(ContactFixtures.Request());

        var outcome = await _sut.DispatchAsync(AutoReply(request), CancellationToken.None);

        outcome.Should().BeNull();
        _sender.Verify(sender => sender.SendAsync(It.IsAny<ContactEmail>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    private static ContactDueDelivery Notification(ContactRequest request) => new(request.Id, ContactEmailKind.Notification);

    private static ContactDueDelivery AutoReply(ContactRequest request) => new(request.Id, ContactEmailKind.AutoReply);

    private List<ContactEmail> Capture()
    {
        var sent = new List<ContactEmail>();
        _sender.Setup(sender => sender.SendAsync(It.IsAny<ContactEmail>(), It.IsAny<CancellationToken>()))
            .Callback<ContactEmail, CancellationToken>((email, _) => sent.Add(email))
            .ReturnsAsync(ContactDeliveryResult.Success(202, "Accepted", TimeSpan.Zero));
        return sent;
    }

    private void Returns(ContactDeliveryResult result) =>
        _sender.Setup(sender => sender.SendAsync(It.IsAny<ContactEmail>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(result);

    private ContactRequest Arrange(ContactRequest request)
    {
        _repository.Items.Add(request);
        return request;
    }
}
