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

        request.Status.Should().Be(ContactRequestStatus.Pending);
        request.CreatedAt.Should().Be(Now);
        request.NextAttemptAt.Should().Be(Now);
        request.Attempts.Should().Be(0);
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
        request.RecordAttempt(ContactFixtures.Transient(), Now);

        var attempt = request.RecordAttempt(ContactDeliveryResult.Success(202, "Accepted", TimeSpan.FromMilliseconds(321.4)), Now.AddMinutes(1));

        request.Status.Should().Be(ContactRequestStatus.Sent);
        request.SentAt.Should().Be(Now.AddMinutes(1));
        request.NextAttemptAt.Should().BeNull();
        request.LastError.Should().BeNull();
        request.Attempts.Should().Be(2);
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
            request.RecordAttempt(ContactFixtures.Transient(), at);
            request.Status.Should().Be(ContactRequestStatus.Pending);
            waits.Add(request.NextAttemptAt!.Value - at);
            at = request.NextAttemptAt.Value;
        }

        request.RecordAttempt(ContactFixtures.Transient(), at);

        waits.Should().Equal(
            TimeSpan.FromMinutes(1), TimeSpan.FromMinutes(5), TimeSpan.FromMinutes(30), TimeSpan.FromHours(2), TimeSpan.FromHours(6));
        request.Status.Should().Be(ContactRequestStatus.Failed);
        request.Attempts.Should().Be(6);
        request.NextAttemptAt.Should().BeNull();
        request.LastError.Should().Be("HTTP 503: ServiceUnavailable");
    }

    [Fact]
    public void RecordAttempt_PermanentFailure_FailsAtOnce()
    {
        var request = ContactFixtures.Request();

        var attempt = request.RecordAttempt(ContactDeliveryResult.Permanent(403, "ErrorAccessDenied: Access is denied.", TimeSpan.Zero), Now);

        request.Status.Should().Be(ContactRequestStatus.Failed);
        request.NextAttemptAt.Should().BeNull();
        request.LastError.Should().Be("HTTP 403: ErrorAccessDenied: Access is denied.");
        attempt.Success.Should().BeFalse();
        attempt.ErrorKind.Should().Be(ContactDeliveryErrorKind.Permanent);
    }

    [Fact]
    public void RecordAttempt_RetryAfterLongerThanTheSchedule_WaitsForRetryAfter()
    {
        var request = ContactFixtures.Request();

        request.RecordAttempt(ContactFixtures.Transient(TimeSpan.FromMinutes(10)), Now);

        request.NextAttemptAt.Should().Be(Now.AddMinutes(10));
    }

    [Fact]
    public void RecordAttempt_RetryAfterShorterThanTheSchedule_KeepsTheSchedule()
    {
        var request = ContactFixtures.Request();

        request.RecordAttempt(ContactFixtures.Transient(TimeSpan.FromSeconds(5)), Now);

        request.NextAttemptAt.Should().Be(Now.AddMinutes(1));
    }

    [Fact]
    public void RecordAttempt_TimeoutWithoutStatus_DescribesTheErrorOnly()
    {
        var request = ContactFixtures.Request();

        request.RecordAttempt(ContactDeliveryResult.Transient(null, "Timed out.", TimeSpan.FromSeconds(15)), Now);

        request.LastError.Should().Be("Timed out.");
        request.DeliveryAttempts.Single().StatusCode.Should().BeNull();
    }

    [Fact]
    public void Retry_FailedRequest_IsPendingDueNowWithAFreshSchedule()
    {
        var request = ContactFixtures.FailedRequest();

        var result = request.Retry(Now.AddHours(3));
        request.RecordAttempt(ContactFixtures.Transient(), Now.AddHours(3));

        result.IsSuccessful.Should().BeTrue();
        request.Status.Should().Be(ContactRequestStatus.Pending);
        request.NextAttemptAt.Should().Be(Now.AddHours(3).AddMinutes(1));
        request.Attempts.Should().Be(2);
    }

    [Fact]
    public void Retry_NotFailed_FailsWithRetryNotAllowed()
    {
        var pending = ContactFixtures.Request();
        var sent = ContactFixtures.Request();
        sent.RecordAttempt(ContactDeliveryResult.Success(202, null, TimeSpan.Zero), Now);

        pending.Retry(Now).HasError(ValidationKeys.Contact.RetryNotAllowed).Should().BeTrue();
        var sentResult = sent.Retry(Now);

        sentResult.HasError(ValidationKeys.Contact.RetryNotAllowed).Should().BeTrue();
        sentResult.ValidationMessages.Single().Parameters.Should().Equal("sent");
        sent.Status.Should().Be(ContactRequestStatus.Sent);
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

        var attempt = request.RecordAttempt(
            ContactDeliveryResult.Permanent(400, "\0" + new string('x', 3000), TimeSpan.Zero), Now);

        attempt.ResponseText.Should().HaveLength(ContactTexts.MaxLength).And.NotContain("\0");
        request.LastError.Should().HaveLength(ContactTexts.MaxLength);
    }
}
