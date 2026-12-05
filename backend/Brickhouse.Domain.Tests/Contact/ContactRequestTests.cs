using AwesomeAssertions;
using Brickhouse.Domain.Contact;
using Brickhouse.Domain.Tests.Fixtures;
using Shared.Domain;

namespace Brickhouse.Domain.Tests.Contact;

public class ContactRequestTests
{
    private static readonly DateTime Now = DomainFixtures.Now;

    [Fact]
    public void Create_ValidSubmission_IsPendingAndDueAtOnce()
    {
        var request = ContactFixtures.Request();

        request.Notification.Status.Should().Be(ContactRequestStatus.Pending);
        request.CreatedAt.Should().Be(Now);
        request.Notification.NextAttemptAt.Should().Be(Now);
        request.Notification.Attempts.Should().Be(0);
        request.IsDueAt(Now).Should().BeTrue();
        request.IsDueAt(Now.AddSeconds(-1)).Should().BeFalse();
        request.Id.Version.Should().Be(7);
    }

    [Fact]
    public void Create_InvalidSubmission_Fails()
    {
        var (result, _) = ContactRequest.Create(ContactFixtures.Submission with { Email = "nope" }, Now);

        result.HasError(ValidationKeys.Contact.EmailInvalid).Should().BeTrue();
    }

    [Fact]
    public void RecordAttempt_Success_MarksSentAndKeepsTheAttempt()
    {
        var request = ContactFixtures.Request();
        request.RecordAttempt(ContactEmailKind.Notification, ContactFixtures.Transient(), Now);

        var attempt = request.RecordAttempt(ContactEmailKind.Notification, ContactDeliveryResult.Success(202, "Accepted", TimeSpan.FromMilliseconds(321.4)), Now.AddMinutes(1));

        request.Notification.Status.Should().Be(ContactRequestStatus.Sent);
        request.Notification.SentAt.Should().Be(Now.AddMinutes(1));
        request.Notification.NextAttemptAt.Should().BeNull();
        request.Notification.LastError.Should().BeNull();
        request.Notification.Attempts.Should().Be(2);
        request.DeliveryAttempts.Should().HaveCount(2);
        attempt.Success.Should().BeTrue();
        attempt.ErrorKind.Should().Be(ContactDeliveryErrorKind.None);
        attempt.StatusCode.Should().Be(202);
        attempt.DurationMs.Should().Be(321);
        attempt.ContactRequestId.Should().Be(request.Id);
        request.IsDueAt(Now.AddDays(1)).Should().BeFalse();
    }

    [Fact]
    public void RecordAttempt_TransientFailures_FollowTheScheduleThenFail()
    {
        var request = ContactFixtures.Request();
        var at = Now;
        var waits = new List<TimeSpan>();

        for (var attempt = 1; attempt < ContactRetrySchedule.MaxAttempts; attempt++)
        {
            request.RecordAttempt(ContactEmailKind.Notification, ContactFixtures.Transient(), at);
            request.Notification.Status.Should().Be(ContactRequestStatus.Pending);
            waits.Add(request.Notification.NextAttemptAt!.Value - at);
            at = request.Notification.NextAttemptAt.Value;
        }

        request.RecordAttempt(ContactEmailKind.Notification, ContactFixtures.Transient(), at);

        waits.Should().Equal(
            TimeSpan.FromMinutes(1), TimeSpan.FromMinutes(5), TimeSpan.FromMinutes(30), TimeSpan.FromHours(2), TimeSpan.FromHours(6));
        request.Notification.Status.Should().Be(ContactRequestStatus.Failed);
        request.Notification.Attempts.Should().Be(6);
        request.Notification.NextAttemptAt.Should().BeNull();
        request.Notification.LastError.Should().Be("HTTP 503: ServiceUnavailable");
    }

    [Fact]
    public void RecordAttempt_PermanentFailure_FailsAtOnce()
    {
        var request = ContactFixtures.Request();

        var attempt = request.RecordAttempt(ContactEmailKind.Notification, ContactDeliveryResult.Permanent(403, "ErrorAccessDenied: Access is denied.", TimeSpan.Zero), Now);

        request.Notification.Status.Should().Be(ContactRequestStatus.Failed);
        request.Notification.NextAttemptAt.Should().BeNull();
        request.Notification.LastError.Should().Be("HTTP 403: ErrorAccessDenied: Access is denied.");
        attempt.Success.Should().BeFalse();
        attempt.ErrorKind.Should().Be(ContactDeliveryErrorKind.Permanent);
    }

    [Fact]
    public void RecordAttempt_RetryAfterLongerThanTheSchedule_WaitsForRetryAfter()
    {
        var request = ContactFixtures.Request();

        request.RecordAttempt(ContactEmailKind.Notification, ContactFixtures.Transient(TimeSpan.FromMinutes(10)), Now);

        request.Notification.NextAttemptAt.Should().Be(Now.AddMinutes(10));
    }

    [Fact]
    public void RecordAttempt_RetryAfterShorterThanTheSchedule_KeepsTheSchedule()
    {
        var request = ContactFixtures.Request();

        request.RecordAttempt(ContactEmailKind.Notification, ContactFixtures.Transient(TimeSpan.FromSeconds(5)), Now);

        request.Notification.NextAttemptAt.Should().Be(Now.AddMinutes(1));
    }

    [Fact]
    public void RecordAttempt_TimeoutWithoutStatus_DescribesTheErrorOnly()
    {
        var request = ContactFixtures.Request();

        request.RecordAttempt(ContactEmailKind.Notification, ContactDeliveryResult.Transient(null, "Timed out.", TimeSpan.FromSeconds(15)), Now);

        request.Notification.LastError.Should().Be("Timed out.");
        request.DeliveryAttempts.Single().StatusCode.Should().BeNull();
    }

    [Fact]
    public void Retry_FailedRequest_IsPendingDueNowWithAFreshSchedule()
    {
        var request = ContactFixtures.FailedRequest();

        var result = request.Retry(Now.AddHours(3));
        request.RecordAttempt(ContactEmailKind.Notification, ContactFixtures.Transient(), Now.AddHours(3));

        result.IsSuccessful.Should().BeTrue();
        request.Notification.Status.Should().Be(ContactRequestStatus.Pending);
        request.Notification.NextAttemptAt.Should().Be(Now.AddHours(3).AddMinutes(1));
        request.Notification.Attempts.Should().Be(2);
    }

    [Fact]
    public void Retry_NotFailed_FailsWithRetryNotAllowed()
    {
        var pending = ContactFixtures.Request();
        var sent = ContactFixtures.Request();
        sent.RecordAttempt(ContactEmailKind.Notification, ContactDeliveryResult.Success(202, null, TimeSpan.Zero), Now);

        pending.Retry(Now).HasError(ValidationKeys.Contact.RetryNotAllowed).Should().BeTrue();
        var sentResult = sent.Retry(Now);

        sentResult.HasError(ValidationKeys.Contact.RetryNotAllowed).Should().BeTrue();
        sentResult.ValidationMessages.Single().Parameters.Should().Equal("sent");
        sent.Notification.Status.Should().Be(ContactRequestStatus.Sent);
    }

    [Fact]
    public void RedactPersonalData_ReplacesTheVisitorsDetailsWhereverTheyAppearWhole()
    {
        var request = ContactFixtures.Request();

        var redacted = request.RedactPersonalData(
            "Recipient 'JAN.PEETERS@example.com' (Jan Peeters, +32 470 12 34 56) is invalid. Janssens stays.");

        redacted.Should().Be("Recipient '[redacted]' ([redacted], [redacted]) is invalid. Janssens stays.");
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    public void RedactPersonalData_NoText_ReturnsItUnchanged(string? text)
    {
        ContactFixtures.Request().RedactPersonalData(text).Should().Be(text);
    }

    [Fact]
    public void RecordAttempt_LongProviderText_IsStoredCutAndWithoutNulCharacters()
    {
        var request = ContactFixtures.Request();

        var attempt = request.RecordAttempt(ContactEmailKind.Notification,
            ContactDeliveryResult.Permanent(400, "\0" + new string('x', 3000), TimeSpan.Zero), Now);

        attempt.ResponseText.Should().HaveLength(ContactTexts.MaxLength).And.NotContain("\0");
        request.Notification.LastError.Should().HaveLength(ContactTexts.MaxLength);
    }

    [Fact]
    public void Create_WithAutoReply_QueuesBothDeliveriesDueAtOnce()
    {
        var request = ContactFixtures.Request(withAutoReply: true);

        request.AutoReply!.Status.Should().Be(ContactRequestStatus.Pending);
        request.AutoReply.NextAttemptAt.Should().Be(Now);
        request.DueAt(Now).Should().Equal(ContactEmailKind.Notification, ContactEmailKind.AutoReply);
        ContactFixtures.Request().DueAt(Now).Should().Equal(ContactEmailKind.Notification);
    }

    [Fact]
    public void RecordAttempt_TheTwoDeliveries_RetryIndependently()
    {
        var request = ContactFixtures.Request(withAutoReply: true);

        request.RecordAttempt(ContactEmailKind.Notification, ContactDeliveryResult.Success(202, "Accepted", TimeSpan.Zero), Now);
        var attempt = request.RecordAttempt(ContactEmailKind.AutoReply, ContactFixtures.Transient(), Now);
        request.RecordAttempt(ContactEmailKind.AutoReply, ContactFixtures.Transient(), Now.AddMinutes(1));

        request.Notification.Status.Should().Be(ContactRequestStatus.Sent);
        request.Notification.Attempts.Should().Be(1);
        request.AutoReply!.Status.Should().Be(ContactRequestStatus.Pending);
        request.AutoReply.Attempts.Should().Be(2);
        request.AutoReply.NextAttemptAt.Should().Be(Now.AddMinutes(1).AddMinutes(5), "its own schedule, untouched by the notification");
        request.AutoReply.LastError.Should().Be("HTTP 503: ServiceUnavailable");
        request.DueAt(Now.AddMinutes(6)).Should().Equal(ContactEmailKind.AutoReply);
        attempt.Kind.Should().Be(ContactEmailKind.AutoReply);
        request.DeliveryAttempts.Select(recorded => recorded.Kind)
            .Should().Equal(ContactEmailKind.Notification, ContactEmailKind.AutoReply, ContactEmailKind.AutoReply);
    }

    [Fact]
    public void RecordAttempt_AutoReplyTheRequestDoesNotGet_Throws()
    {
        var request = ContactFixtures.Request();

        var act = () => request.RecordAttempt(ContactEmailKind.AutoReply, ContactFixtures.Transient(), Now);

        act.Should().Throw<InvalidOperationException>();
    }

    [Fact]
    public void Retry_BothFailed_QueuesBothWithAFreshSchedule()
    {
        var request = ContactFixtures.Request(withAutoReply: true);
        request.RecordAttempt(ContactEmailKind.Notification, ContactDeliveryResult.Permanent(403, "ErrorAccessDenied", TimeSpan.Zero), Now);
        request.RecordAttempt(ContactEmailKind.AutoReply, ContactDeliveryResult.Permanent(400, "ErrorInvalidRecipients", TimeSpan.Zero), Now);

        var result = request.Retry(Now.AddHours(1));

        result.IsSuccessful.Should().BeTrue();
        request.DueAt(Now.AddHours(1)).Should().Equal(ContactEmailKind.Notification, ContactEmailKind.AutoReply);
        request.AutoReply!.ConsecutiveFailures.Should().Be(0);
    }

    [Fact]
    public void Retry_OnlyTheAutoReplyFailed_QueuesItAndLeavesTheSentNotification()
    {
        var request = ContactFixtures.Request(withAutoReply: true);
        request.RecordAttempt(ContactEmailKind.Notification, ContactDeliveryResult.Success(202, null, TimeSpan.Zero), Now);
        request.RecordAttempt(ContactEmailKind.AutoReply, ContactDeliveryResult.Permanent(400, "ErrorInvalidRecipients", TimeSpan.Zero), Now);

        var result = request.Retry(Now.AddHours(1));

        result.IsSuccessful.Should().BeTrue();
        request.Notification.Status.Should().Be(ContactRequestStatus.Sent);
        request.AutoReply!.Status.Should().Be(ContactRequestStatus.Pending);
        request.DueAt(Now.AddHours(1)).Should().Equal(ContactEmailKind.AutoReply);
    }

    [Fact]
    public void Retry_AutoReplyPendingAndNotificationSent_FailsWithRetryNotAllowed()
    {
        var request = ContactFixtures.Request(withAutoReply: true);
        request.RecordAttempt(ContactEmailKind.Notification, ContactDeliveryResult.Success(202, null, TimeSpan.Zero), Now);

        request.Retry(Now).HasError(ValidationKeys.Contact.RetryNotAllowed).Should().BeTrue();
    }
}
