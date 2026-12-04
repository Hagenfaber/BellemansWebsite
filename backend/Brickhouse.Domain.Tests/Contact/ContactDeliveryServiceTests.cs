using AwesomeAssertions;
using Brickhouse.Domain.Contact;
using Brickhouse.Domain.Tests.Fixtures;
using Microsoft.Extensions.Time.Testing;
using Moq;

namespace Brickhouse.Domain.Tests.Contact;

public class ContactDeliveryServiceTests
{
    private readonly InMemoryContactRequestRepository _repository = new();
    private readonly Mock<IContactNotificationSender> _sender = new();
    private readonly FakeTimeProvider _time = new(new DateTimeOffset(DomainFixtures.Now));
    private readonly ContactDeliveryService _sut;

    public ContactDeliveryServiceTests()
    {
        _sut = new ContactDeliveryService(_repository, _sender.Object, _time);
    }

    [Fact]
    public async Task ListDueAsync_ReturnsOnlyPendingRequestsWhoseTimeHasCome()
    {
        var due = Arrange(ContactFixtures.Request());
        var later = Arrange(ContactFixtures.Request());
        later.RecordAttempt(ContactFixtures.Transient(), DomainFixtures.Now);
        Arrange(ContactFixtures.FailedRequest());

        var ids = await _sut.ListDueAsync(10, CancellationToken.None);

        ids.Should().Equal(due.Id);
    }

    [Fact]
    public async Task DispatchAsync_Success_RecordsTheAttemptAndMarksSent()
    {
        var request = Arrange(ContactFixtures.Request());
        Returns(ContactDeliveryResult.Success(202, "Accepted", TimeSpan.FromMilliseconds(250)));

        var outcome = await _sut.DispatchAsync(request.Id, CancellationToken.None);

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

        var outcome = await _sut.DispatchAsync(request.Id, CancellationToken.None);

        outcome!.BecameFailed.Should().BeTrue();
        outcome.NextAttemptAt.Should().BeNull();
    }

    [Fact]
    public async Task DispatchAsync_TransientFailure_SchedulesTheNextAttempt()
    {
        var request = Arrange(ContactFixtures.Request());
        Returns(ContactFixtures.Transient());

        var outcome = await _sut.DispatchAsync(request.Id, CancellationToken.None);

        outcome!.Status.Should().Be(ContactRequestStatus.Pending);
        outcome.NextAttemptAt.Should().Be(DomainFixtures.Now.AddMinutes(1));
    }

    [Fact]
    public async Task DispatchAsync_ProviderTextWithTheVisitorsDetails_IsRedacted()
    {
        var request = Arrange(ContactFixtures.Request());
        Returns(ContactDeliveryResult.Permanent(400, "Reply-To jan.peeters@example.com is invalid", TimeSpan.Zero));

        var outcome = await _sut.DispatchAsync(request.Id, CancellationToken.None);

        outcome!.Attempt.ResponseText.Should().Be("Reply-To [redacted] is invalid");
        request.LastError.Should().NotContain("jan.peeters");
    }

    [Fact]
    public async Task DispatchAsync_SenderThrows_CountsAsATransientFailure()
    {
        var request = Arrange(ContactFixtures.Request());
        _sender.Setup(sender => sender.SendAsync(request, It.IsAny<CancellationToken>()))
            .ThrowsAsync(new InvalidOperationException("Boom"));

        var outcome = await _sut.DispatchAsync(request.Id, CancellationToken.None);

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
        _sender.Setup(sender => sender.SendAsync(request, It.IsAny<CancellationToken>()))
            .ThrowsAsync(new OperationCanceledException(cancellation.Token));

        var act = () => _sut.DispatchAsync(request.Id, cancellation.Token);

        await act.Should().ThrowAsync<OperationCanceledException>();
        request.Attempts.Should().Be(0);
    }

    [Fact]
    public async Task DispatchAsync_DeletedOrNotDue_SendsNothing()
    {
        var notDue = Arrange(ContactFixtures.FailedRequest());

        var deleted = await _sut.DispatchAsync(Guid.NewGuid(), CancellationToken.None);
        var failed = await _sut.DispatchAsync(notDue.Id, CancellationToken.None);

        deleted.Should().BeNull();
        failed.Should().BeNull();
        _sender.Verify(sender => sender.SendAsync(It.IsAny<ContactRequest>(), It.IsAny<CancellationToken>()), Times.Never);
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

    private void Returns(ContactDeliveryResult result) =>
        _sender.Setup(sender => sender.SendAsync(It.IsAny<ContactRequest>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(result);

    private ContactRequest Arrange(ContactRequest request)
    {
        _repository.Items.Add(request);
        return request;
    }
}
