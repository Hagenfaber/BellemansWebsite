using Brickhouse.Domain.Contact;
using Microsoft.EntityFrameworkCore;
using Shared.Database;

namespace Brickhouse.Database.Repositories;

public class ContactRequestRepository(ICustomDbContextFactory<BrickhouseDbContext> dbContextFactory)
    : BaseRepository<ContactRequest, BrickhouseDbContext>(dbContextFactory), IContactRequestRepository
{
    public Task<ContactRequest?> GetWithAttemptsNonTrackingAsync(Guid id, CancellationToken cancellationToken) =>
        Set.AsNoTracking()
            .TagWith(Tag(nameof(GetWithAttemptsNonTrackingAsync)))
            .Include(request => request.DeliveryAttempts.OrderBy(attempt => attempt.At))
            .FirstOrDefaultAsync(request => request.Id == id, cancellationToken);

    public Task<List<ContactRequest>> ListNonTrackingAsync(
        ContactRequestStatus? status, int skip, int take, CancellationToken cancellationToken) =>
        OfStatus(Set.AsNoTracking().TagWith(Tag(nameof(ListNonTrackingAsync))), status)
            .OrderByDescending(request => request.CreatedAt)
            .ThenByDescending(request => request.Id)
            .Skip(skip)
            .Take(take)
            .ToListAsync(cancellationToken);

    public Task<int> CountAsync(ContactRequestStatus? status, CancellationToken cancellationToken) =>
        OfStatus(Set.TagWith(Tag(nameof(CountAsync))), status)
            .CountAsync(cancellationToken);

    public Task<List<Guid>> ListDueIdsAsync(DateTime now, int limit, CancellationToken cancellationToken) =>
        Set.AsNoTracking()
            .TagWith(Tag(nameof(ListDueIdsAsync)))
            .Where(request => request.Status == ContactRequestStatus.Pending && request.NextAttemptAt <= now)
            .OrderBy(request => request.NextAttemptAt)
            .ThenBy(request => request.Id)
            .Select(request => request.Id)
            .Take(limit)
            .ToListAsync(cancellationToken);

    public Task<int> DeleteCreatedBeforeAsync(DateTime cutoff, CancellationToken cancellationToken) =>
        Set.TagWith(Tag(nameof(DeleteCreatedBeforeAsync)))
            .Where(request => request.CreatedAt < cutoff)
            .ExecuteDeleteAsync(cancellationToken);

    private static IQueryable<ContactRequest> OfStatus(IQueryable<ContactRequest> query, ContactRequestStatus? status) =>
        status is null ? query : query.Where(request => request.Status == status);
}
