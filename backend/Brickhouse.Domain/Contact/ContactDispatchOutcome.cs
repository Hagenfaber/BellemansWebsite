namespace Brickhouse.Domain.Contact;

/// <summary>One e-mail of a contact request that is due for an attempt.</summary>
public sealed record ContactDueDelivery(Guid RequestId, ContactEmailKind Kind);

/// <summary>What delivering one e-mail of a request came to: everything the delivery job logs, nothing personal.</summary>
/// <param name="AttemptNumber">The delivery's attempt count after this attempt.</param>
public sealed record ContactDispatchOutcome(
    Guid RequestId,
    ContactEmailKind Kind,
    int AttemptNumber,
    ContactDeliveryAttempt Attempt,
    ContactRequestStatus Status,
    DateTime? NextAttemptAt)
{
    /// <summary>This attempt made the delivery give up: a permanent error or the last retry.</summary>
    public bool BecameFailed => Status == ContactRequestStatus.Failed;
}
