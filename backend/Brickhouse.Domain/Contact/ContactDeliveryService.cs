namespace Brickhouse.Domain.Contact;

/// <summary>
/// Delivers the e-mails of stored contact requests through the <see cref="IContactEmailSender"/> and
/// removes requests after the retention period. Used by the Admin API's background jobs, one e-mail per scope.
/// </summary>
public sealed class ContactDeliveryService(
    IContactRequestRepository repository, ContactEmailComposer composer, IContactEmailSender sender, TimeProvider time)
{
    private DateTime Now => time.GetUtcNow().UtcDateTime;

    /// <summary>The due e-mails of at most <paramref name="limit"/> requests, longest waiting first, a request's notification first.</summary>
    public Task<List<ContactDueDelivery>> ListDueAsync(int limit, CancellationToken cancellationToken) =>
        repository.ListDueAsync(Now, limit, cancellationToken);

    /// <summary>
    /// Sends one e-mail of a request when it is still due and records the attempt; the caller saves it.
    /// Null when the request was deleted or the e-mail is no longer due (an admin acted on it meanwhile),
    /// so nothing was sent.
    /// </summary>
    public async Task<ContactDispatchOutcome?> DispatchAsync(ContactDueDelivery due, CancellationToken cancellationToken)
    {
        var request = await repository.GetAsync(due.RequestId, cancellationToken);
        var delivery = request?.DeliveryOf(due.Kind);
        if (request is null || delivery is null || !delivery.IsDueAt(Now))
        {
            return null;
        }

        var result = await SendAsync(request, due.Kind, cancellationToken);
        var redacted = result.WithResponseText(request.RedactPersonalData(result.ResponseText));
        var attempt = request.RecordAttempt(due.Kind, redacted, Now);
        return new ContactDispatchOutcome(request.Id, due.Kind, delivery.Attempts, attempt, delivery.Status, delivery.NextAttemptAt);
    }

    /// <summary>Deletes the requests older than <paramref name="retentionDays"/> days; returns how many.</summary>
    public Task<int> PurgeAsync(int retentionDays, CancellationToken cancellationToken) =>
        repository.DeleteCreatedBeforeAsync(Now.AddDays(-retentionDays), cancellationToken);

    /// <summary>
    /// A sender that throws anyway (a bug, not a provider answer) counts as a transient failure, so the
    /// e-mail is retried on the schedule instead of on every run. An automatic reply whose template is
    /// gone fails permanently without a send: only an admin can bring the template back.
    /// </summary>
    private async Task<ContactDeliveryResult> SendAsync(
        ContactRequest request, ContactEmailKind kind, CancellationToken cancellationToken)
    {
        var started = time.GetTimestamp();
        try
        {
            var email = await composer.ComposeAsync(request, kind, cancellationToken);
            if (email is null)
            {
                return ContactDeliveryResult.Permanent(null, NoTemplateText(request.Language), time.GetElapsedTime(started));
            }

            return await sender.SendAsync(email, cancellationToken);
        }
        catch (Exception exception) when (exception is not OperationCanceledException || !cancellationToken.IsCancellationRequested)
        {
            return ContactDeliveryResult.Transient(
                null, $"{exception.GetType().Name}: {exception.Message}", time.GetElapsedTime(started));
        }
    }

    private static string NoTemplateText(string languageCode) =>
        $"Not sent: the automatic reply in '{languageCode}' was disabled or deleted after the message arrived.";
}
