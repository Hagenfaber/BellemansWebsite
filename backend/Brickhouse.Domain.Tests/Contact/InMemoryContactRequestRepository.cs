using Brickhouse.Domain.Contact;
using Brickhouse.Domain.Tests.Fixtures;

namespace Brickhouse.Domain.Tests.Contact;

public sealed class InMemoryContactRequestRepository : InMemoryRepository<ContactRequest>, IContactRequestRepository
{
    /// <summary>The cut-off of every retention purge, in order.</summary>
    public List<DateTime> PurgeCutoffs { get; } = [];

    public Task<ContactRequest?> GetWithAttemptsNonTrackingAsync(Guid id, CancellationToken cancellationToken) =>
        GetAsync(id, cancellationToken);

    public Task<List<ContactRequest>> ListNonTrackingAsync(
        ContactRequestStatus? status, int skip, int take, CancellationToken cancellationToken) =>
        Task.FromResult(OfStatus(status).OrderByDescending(request => request.CreatedAt).Skip(skip).Take(take).ToList());

    public Task<int> CountAsync(ContactRequestStatus? status, CancellationToken cancellationToken) =>
        Task.FromResult(OfStatus(status).Count());

    public Task<List<ContactDueDelivery>> ListDueAsync(DateTime now, int limit, CancellationToken cancellationToken) =>
        Task.FromResult(Items.Where(request => request.IsDueAt(now))
            .OrderBy(request => request.DeliveryOf(request.DueAt(now)[0])!.NextAttemptAt)
            .Take(limit)
            .SelectMany(request => request.DueAt(now).Select(kind => new ContactDueDelivery(request.Id, kind)))
            .ToList());

    public Task<int> DeleteCreatedBeforeAsync(DateTime cutoff, CancellationToken cancellationToken)
    {
        PurgeCutoffs.Add(cutoff);
        return Task.FromResult(Items.RemoveAll(request => request.CreatedAt < cutoff));
    }

    private IEnumerable<ContactRequest> OfStatus(ContactRequestStatus? status) =>
        Items.Where(request => status is null || request.Notification.Status == status);
}
