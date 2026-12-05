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

    public async Task<List<ContactDueDelivery>> ListDueAsync(DateTime now, int limit, CancellationToken cancellationToken)
    {
        var due = await Set.AsNoTracking()
            .TagWith(Tag(nameof(ListDueAsync)))
            .Select(request => new
            {
                request.Id,
                Notification = request.Notification.Status == ContactRequestStatus.Pending && request.Notification.NextAttemptAt <= now,
                AutoReply = request.AutoReply!.Status == ContactRequestStatus.Pending && request.AutoReply.NextAttemptAt <= now,
                NotificationAt = request.Notification.NextAttemptAt,
                AutoReplyAt = request.AutoReply.NextAttemptAt,
            })
            .Where(request => request.Notification || request.AutoReply)
            .OrderBy(request => request.Notification ? request.NotificationAt : request.AutoReplyAt)
            .ThenBy(request => request.Id)
            .Take(limit)
            .ToListAsync(cancellationToken);

        return
        [
            .. due.SelectMany(request => new[]
            {
                (Due: request.Notification, Delivery: new ContactDueDelivery(request.Id, ContactEmailKind.Notification)),
                (Due: request.AutoReply, Delivery: new ContactDueDelivery(request.Id, ContactEmailKind.AutoReply)),
            }.Where(candidate => candidate.Due).Select(candidate => candidate.Delivery)),
        ];
    }

    public Task<int> DeleteCreatedBeforeAsync(DateTime cutoff, CancellationToken cancellationToken) =>
        Set.TagWith(Tag(nameof(DeleteCreatedBeforeAsync)))
            .Where(request => request.CreatedAt < cutoff)
            .ExecuteDeleteAsync(cancellationToken);

    private static IQueryable<ContactRequest> OfStatus(IQueryable<ContactRequest> query, ContactRequestStatus? status) =>
        status is null ? query : query.Where(request => request.Notification.Status == status);
}
