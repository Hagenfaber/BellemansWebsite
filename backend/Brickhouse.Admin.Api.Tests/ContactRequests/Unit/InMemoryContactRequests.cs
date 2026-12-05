using Brickhouse.Domain.Contact;

namespace Brickhouse.Admin.Api.Tests.ContactRequests.Unit;

/// <summary>An <see cref="IContactRequestRepository"/> over a list, shared by every scope of a test.</summary>
internal sealed class InMemoryContactRequests : IContactRequestRepository
{
    public List<ContactRequest> Items { get; } = [];

    public List<DateTime> PurgeCutoffs { get; } = [];

    public ContactRequest Add(string name = "Zelda Quixote", DateTime? createdAt = null, bool withAutoReply = false)
    {
        var submission = new ContactSubmission(
            name, "zelda.quixote@example.com", "+32 470 99 88 77", "Geheim bericht", "nl", "/contact");
        var (result, request) = ContactRequest.Create(submission, createdAt ?? ContactDeliveryHarness.Start.UtcDateTime, withAutoReply);
        if (result.IsFailure)
        {
            throw new InvalidOperationException(result.ToString());
        }

        Items.Add(request);
        return request;
    }

    public Task<ContactRequest?> GetAsync(Guid id, CancellationToken cancellationToken) =>
        Task.FromResult(Items.Find(request => request.Id == id));

    public Task<ContactRequest?> GetNonTrackingAsync(Guid id, CancellationToken cancellationToken) => GetAsync(id, cancellationToken);

    public Task<List<ContactRequest>> GetAllAsync(CancellationToken cancellationToken) => Task.FromResult(Items.ToList());

    public Task<List<ContactRequest>> GetAllNonTrackingAsync(CancellationToken cancellationToken) => GetAllAsync(cancellationToken);

    public void Save(ContactRequest entity) => Items.Add(entity);

    public void Delete(ContactRequest entity) => Items.Remove(entity);

    public Task<ContactRequest?> GetWithAttemptsNonTrackingAsync(Guid id, CancellationToken cancellationToken) =>
        GetAsync(id, cancellationToken);

    public Task<List<ContactRequest>> ListNonTrackingAsync(
        ContactRequestStatus? status, int skip, int take, CancellationToken cancellationToken) =>
        Task.FromResult(Items.Where(request => status is null || request.Notification.Status == status).Skip(skip).Take(take).ToList());

    public Task<int> CountAsync(ContactRequestStatus? status, CancellationToken cancellationToken) =>
        Task.FromResult(Items.Count(request => status is null || request.Notification.Status == status));

    public Task<List<ContactDueDelivery>> ListDueAsync(DateTime now, int limit, CancellationToken cancellationToken) =>
        Task.FromResult(Items.Where(request => request.IsDueAt(now))
            .Take(limit)
            .SelectMany(request => request.DueAt(now).Select(kind => new ContactDueDelivery(request.Id, kind)))
            .ToList());

    public Task<int> DeleteCreatedBeforeAsync(DateTime cutoff, CancellationToken cancellationToken)
    {
        PurgeCutoffs.Add(cutoff);
        return Task.FromResult(Items.RemoveAll(request => request.CreatedAt < cutoff));
    }
}
