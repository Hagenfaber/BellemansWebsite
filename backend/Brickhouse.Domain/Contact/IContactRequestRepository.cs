using Shared.Database;

namespace Brickhouse.Domain.Contact;

public interface IContactRequestRepository : IBaseRepository<ContactRequest>
{
    /// <summary>One request with its delivery attempts (oldest first), read-only.</summary>
    Task<ContactRequest?> GetWithAttemptsNonTrackingAsync(Guid id, CancellationToken cancellationToken);

    /// <summary>A page of requests, newest first, optionally of one notification status; without their attempts.</summary>
    Task<List<ContactRequest>> ListNonTrackingAsync(
        ContactRequestStatus? status, int skip, int take, CancellationToken cancellationToken);

    /// <summary>How many requests there are, optionally of one notification status.</summary>
    Task<int> CountAsync(ContactRequestStatus? status, CancellationToken cancellationToken);

    /// <summary>
    /// The e-mails due at <paramref name="now"/> of at most <paramref name="limit"/> requests, longest
    /// waiting first; a request's notification before its automatic reply.
    /// </summary>
    Task<List<ContactDueDelivery>> ListDueAsync(DateTime now, int limit, CancellationToken cancellationToken);

    /// <summary>
    /// Deletes every request created before <paramref name="cutoff"/>, with its attempts, in the database
    /// directly rather than through the change tracker; returns how many requests went.
    /// </summary>
    Task<int> DeleteCreatedBeforeAsync(DateTime cutoff, CancellationToken cancellationToken);
}
