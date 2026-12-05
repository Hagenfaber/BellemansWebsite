using Brickhouse.Domain.Contact;

namespace Brickhouse.Admin.Api.ContactRequests;

/// <summary>
/// The structured log lines of a delivery attempt: the e-mail's kind, request id, attempt number, status
/// code, provider response, duration and error kind; Information on success, Warning per failed attempt, Error when the
/// request gives up. The response text has the visitor's details redacted; nothing else personal is logged.
/// </summary>
public static class ContactDeliveryLog
{
    public static void Write(ILogger logger, ContactDispatchOutcome outcome)
    {
        var attempt = outcome.Attempt;
        if (attempt.Success)
        {
            logger.LogInformation(
                "The {ContactEmailKind} e-mail of contact request {ContactRequestId} was delivered on attempt {AttemptNumber}: status {StatusCode} in {DurationMs} ms, {ResponseText}",
                outcome.Kind, outcome.RequestId, outcome.AttemptNumber, attempt.StatusCode, attempt.DurationMs, attempt.ResponseText);
            return;
        }

        logger.LogWarning(
            "Delivery attempt {AttemptNumber} of the {ContactEmailKind} e-mail of contact request {ContactRequestId} failed ({ErrorKind}): status {StatusCode} in {DurationMs} ms, {ResponseText}. Next attempt at {NextAttemptAt}.",
            outcome.AttemptNumber, outcome.Kind, outcome.RequestId, attempt.ErrorKind, attempt.StatusCode, attempt.DurationMs,
            attempt.ResponseText, outcome.NextAttemptAt);

        if (outcome.BecameFailed)
        {
            logger.LogError(
                "The {ContactEmailKind} e-mail of contact request {ContactRequestId} failed after {AttemptNumber} attempt(s) ({ErrorKind}): {ResponseText}. It is kept; an admin can send it again once the cause is fixed.",
                outcome.Kind, outcome.RequestId, outcome.AttemptNumber, attempt.ErrorKind, attempt.ResponseText);
        }
    }
}
