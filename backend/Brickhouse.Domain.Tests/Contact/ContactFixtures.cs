using Brickhouse.Domain.Contact;
using Brickhouse.Domain.Tests.Fixtures;
using JV.ResultUtilities;

namespace Brickhouse.Domain.Tests.Contact;

/// <summary>Valid contact submissions and requests for tests; override fields with <c>with</c>.</summary>
public static class ContactFixtures
{
    public static readonly ContactSubmission Submission = new(
        "Jan Peeters", "jan.peeters@example.com", "+32 470 12 34 56", "Ik wil graag een afspraak.", "nl", "/contact");

    public static ContactRequest Request(ContactSubmission? submission = null, DateTime? createdAt = null, bool withAutoReply = false)
    {
        var (result, request) = ContactRequest.Create(submission ?? Submission, createdAt ?? DomainFixtures.Now, withAutoReply);
        EnsureSuccess(result);
        return request;
    }

    /// <summary>A request that failed permanently at <paramref name="at"/>.</summary>
    public static ContactRequest FailedRequest(DateTime? at = null)
    {
        var request = Request();
        request.RecordAttempt(ContactEmailKind.Notification, ContactDeliveryResult.Permanent(403, "ErrorAccessDenied", TimeSpan.FromMilliseconds(80)), at ?? DomainFixtures.Now);
        return request;
    }

    public static ContactDeliveryResult Transient(TimeSpan? retryAfter = null) =>
        ContactDeliveryResult.Transient(503, "ServiceUnavailable", TimeSpan.FromMilliseconds(120), retryAfter);

    private static void EnsureSuccess(ResultType result)
    {
        if (result.IsFailure)
        {
            throw new InvalidOperationException($"Fixture is invalid: {result}");
        }
    }
}
