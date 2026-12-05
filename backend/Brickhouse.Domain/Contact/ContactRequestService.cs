using Brickhouse.Domain.Activity;
using Brickhouse.Domain.Publishing;
using JV.ResultUtilities;

namespace Brickhouse.Domain.Contact;

/// <summary>
/// Contact requests: the website submits them through the Public API, content admins read, retry and
/// delete them. Changes are only registered; the request's transaction saves them.
/// </summary>
public sealed class ContactRequestService(
    IContactRequestRepository repository, IContactEmailTemplateRepository templates, ActivityLog activity, TimeProvider time)
{
    public const int DefaultPageSize = 50;
    public const int MaxPageSize = 200;

    /// <summary>
    /// Stores a valid submission as a pending request; the delivery job sends it. It gets an automatic
    /// reply when an enabled one exists in its language now; which text it gets is decided at send time.
    /// </summary>
    public async Task<Result<ContactRequest>> SubmitAsync(ContactSubmission submission, CancellationToken cancellationToken)
    {
        var withAutoReply = await HasAutoReplyAsync(submission.Language, cancellationToken);
        var (created, request) = ContactRequest.Create(submission, time.GetUtcNow().UtcDateTime, withAutoReply);
        if (created.IsFailure)
        {
            return created;
        }

        repository.Save(request);
        return request;
    }

    /// <summary>A page of requests, newest first, optionally of one notification status; <paramref name="take"/> is kept between 1 and <see cref="MaxPageSize"/>.</summary>
    public async Task<ContactRequestList> ListAsync(
        ContactRequestStatus? status, int skip, int take, CancellationToken cancellationToken)
    {
        var total = await repository.CountAsync(status, cancellationToken);
        var items = await repository.ListNonTrackingAsync(
            status, Math.Max(skip, 0), Math.Clamp(take, 1, MaxPageSize), cancellationToken);
        return new ContactRequestList(total, items);
    }

    /// <summary>One request with its delivery attempts.</summary>
    public async Task<Result<ContactRequest>> GetAsync(Guid id, CancellationToken cancellationToken)
    {
        var request = await repository.GetWithAttemptsNonTrackingAsync(id, cancellationToken);
        if (request is null)
        {
            return Result.Error(ValidationKeys.Contact.NotFound, id);
        }

        return request;
    }

    /// <summary>Queues every failed e-mail of a request again, due now.</summary>
    public async Task<Result> RetryAsync(Guid id, Edit edit, CancellationToken cancellationToken)
    {
        var request = await repository.GetAsync(id, cancellationToken);
        if (request is null)
        {
            return Result.Error(ValidationKeys.Contact.NotFound, id);
        }

        var retried = request.Retry(edit.At);
        if (retried.IsFailure)
        {
            return retried;
        }

        activity.Record(ActivityActions.ContactRetried, Target(request), edit);
        return Result.Ok();
    }

    /// <summary>Deletes a request and its attempts.</summary>
    public async Task<Result> DeleteAsync(Guid id, Edit edit, CancellationToken cancellationToken)
    {
        var request = await repository.GetAsync(id, cancellationToken);
        if (request is null)
        {
            return Result.Error(ValidationKeys.Contact.NotFound, id);
        }

        repository.Delete(request);
        activity.Record(ActivityActions.ContactDeleted, Target(request), edit);
        return Result.Ok();
    }

    /// <summary>The pending and failed notification counts behind the admin dashboard's alert.</summary>
    public async Task<ContactRequestCounts> CountAsync(CancellationToken cancellationToken)
    {
        var pending = await repository.CountAsync(ContactRequestStatus.Pending, cancellationToken);
        var failed = await repository.CountAsync(ContactRequestStatus.Failed, cancellationToken);
        return new ContactRequestCounts(pending, failed);
    }

    /// <summary>Whether an enabled automatic reply exists in the language; an invalid code never asks the database.</summary>
    private async Task<bool> HasAutoReplyAsync(string? language, CancellationToken cancellationToken)
    {
        var code = (language ?? string.Empty).Trim();
        return Languages.Language.IsValidCode(code) && await templates.HasEnabledAutoReplyAsync(code, cancellationToken);
    }

    /// <summary>
    /// The activity feed is visible to every content editor, so the label is when the request arrived,
    /// never who sent it.
    /// </summary>
    private static ActivityTarget Target(ContactRequest request) =>
        new(ActivityTargets.ContactRequest, request.Id, ContactRequestTime.ToLocalText(request.CreatedAt));
}
