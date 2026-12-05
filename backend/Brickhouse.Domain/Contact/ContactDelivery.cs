namespace Brickhouse.Domain.Contact;

/// <summary>
/// Where one e-mail of a <see cref="ContactRequest"/> stands: the state machine both the notification
/// and the automatic reply follow, each on its own.
/// </summary>
/// <remarks>
/// A pending delivery is sent once <see cref="NextAttemptAt"/> has passed. Transient failures are
/// retried on <see cref="ContactRetrySchedule"/>; a permanent failure, or the last retry failing, makes
/// it <see cref="ContactRequestStatus.Failed"/> until an admin retries it.
/// </remarks>
public sealed class ContactDelivery
{
    public ContactRequestStatus Status { get; private set; }

    /// <summary>Every attempt so far, the admin's retries included.</summary>
    public int Attempts { get; private set; }

    /// <summary>Failed attempts since the delivery was queued or an admin retried it; drives the retry schedule.</summary>
    public int ConsecutiveFailures { get; private set; }

    public DateTime? NextAttemptAt { get; private set; }
    public DateTime? SentAt { get; private set; }

    /// <summary>What went wrong on the last failed attempt; cleared once sent.</summary>
    public string? LastError { get; private set; }

    private ContactDelivery()
    {
    }

    public bool IsFailed => Status == ContactRequestStatus.Failed;

    /// <summary>A pending delivery that is due at <paramref name="now"/>.</summary>
    internal static ContactDelivery DueAt(DateTime now) => new()
    {
        Status = ContactRequestStatus.Pending,
        NextAttemptAt = now,
    };

    public bool IsDueAt(DateTime now) => Status == ContactRequestStatus.Pending && NextAttemptAt <= now;

    /// <summary>Counts an attempt and moves on: sent, retried later, or failed.</summary>
    internal void Record(ContactDeliveryResult result, DateTime at)
    {
        Attempts++;
        if (result.IsSuccess)
        {
            MarkSent(at);
            return;
        }

        RecordFailure(result, at);
    }

    /// <summary>Queues a failed delivery again, due now, with a fresh retry schedule.</summary>
    internal void Requeue(DateTime now)
    {
        Status = ContactRequestStatus.Pending;
        NextAttemptAt = now;
        ConsecutiveFailures = 0;
    }

    private void MarkSent(DateTime at)
    {
        Status = ContactRequestStatus.Sent;
        SentAt = at;
        NextAttemptAt = null;
        LastError = null;
    }

    private void RecordFailure(ContactDeliveryResult result, DateTime at)
    {
        ConsecutiveFailures++;
        LastError = ContactTexts.ForStorage(result.Describe());
        var delay = result.ErrorKind == ContactDeliveryErrorKind.Transient
            ? ContactRetrySchedule.DelayAfter(ConsecutiveFailures, result.RetryAfter)
            : null;
        if (delay is null)
        {
            Status = ContactRequestStatus.Failed;
            NextAttemptAt = null;
            return;
        }

        NextAttemptAt = at + delay;
    }
}
