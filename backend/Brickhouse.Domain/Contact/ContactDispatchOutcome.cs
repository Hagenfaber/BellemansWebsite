namespace Brickhouse.Domain.Contact;

/// <summary>What delivering one request came to: everything the delivery job logs, nothing personal.</summary>
/// <param name="AttemptNumber">The request's attempt count after this attempt.</param>
public sealed record ContactDispatchOutcome(
    Guid RequestId, int AttemptNumber, ContactDeliveryAttempt Attempt, ContactRequestStatus Status, DateTime? NextAttemptAt)
{
    /// <summary>This attempt made the request give up: a permanent error or the last retry.</summary>
    public bool BecameFailed => Status == ContactRequestStatus.Failed;
}
