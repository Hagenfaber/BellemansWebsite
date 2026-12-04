namespace Brickhouse.Domain.Contact;

/// <summary>
/// Delivers stored contact requests through the <see cref="IContactNotificationSender"/> and removes
/// them after the retention period. Used by the Admin API's background jobs, one request per scope.
/// </summary>
public sealed class ContactDeliveryService(
    IContactRequestRepository repository, IContactNotificationSender sender, TimeProvider time)
{
    private DateTime Now => time.GetUtcNow().UtcDateTime;

    /// <summary>The ids of the pending requests that are due, longest waiting first.</summary>
    public Task<List<Guid>> ListDueAsync(int limit, CancellationToken cancellationToken) =>
        repository.ListDueIdsAsync(Now, limit, cancellationToken);

    /// <summary>
    /// Sends one request when it is still due and records the attempt; the caller saves it. Null when the
    /// request was deleted or is no longer due (an admin acted on it meanwhile), so nothing was sent.
    /// </summary>
    public async Task<ContactDispatchOutcome?> DispatchAsync(Guid id, CancellationToken cancellationToken)
    {
        var request = await repository.GetAsync(id, cancellationToken);
        if (request is null || !request.IsDueAt(Now))
        {
            return null;
        }

        var result = await SendAsync(request, cancellationToken);
        var redacted = result.WithResponseText(request.RedactPersonalData(result.ResponseText));
        var attempt = request.RecordAttempt(redacted, Now);
        return new ContactDispatchOutcome(request.Id, request.Attempts, attempt, request.Status, request.NextAttemptAt);
    }

    /// <summary>Deletes the requests older than <paramref name="retentionDays"/> days; returns how many.</summary>
    public Task<int> PurgeAsync(int retentionDays, CancellationToken cancellationToken) =>
        repository.DeleteCreatedBeforeAsync(Now.AddDays(-retentionDays), cancellationToken);

    /// <summary>
    /// A sender that throws anyway (a bug, not a provider answer) counts as a transient failure, so the
    /// request is retried on the schedule instead of on every run.
    /// </summary>
    private async Task<ContactDeliveryResult> SendAsync(ContactRequest request, CancellationToken cancellationToken)
    {
        var started = time.GetTimestamp();
        try
        {
            return await sender.SendAsync(request, cancellationToken);
        }
        catch (Exception exception) when (exception is not OperationCanceledException || !cancellationToken.IsCancellationRequested)
        {
            return ContactDeliveryResult.Transient(
                null, $"{exception.GetType().Name}: {exception.Message}", time.GetElapsedTime(started));
        }
    }
}
