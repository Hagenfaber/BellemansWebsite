using Brickhouse.Domain.Contact;
using Microsoft.EntityFrameworkCore;
using Shared.Database;

namespace Brickhouse.Database.Repositories;

public class ContactEmailTemplateRepository(ICustomDbContextFactory<BrickhouseDbContext> dbContextFactory)
    : BaseRepository<ContactEmailTemplate, BrickhouseDbContext>(dbContextFactory), IContactEmailTemplateRepository
{
    public Task<ContactEmailTemplate?> FindAsync(ContactEmailKind kind, string? languageCode, CancellationToken cancellationToken) =>
        Set.TagWith(Tag(nameof(FindAsync)))
            .FirstOrDefaultAsync(template => template.Kind == kind && template.LanguageCode == languageCode, cancellationToken);

    public Task<ContactEmailTemplate?> FindNonTrackingAsync(
        ContactEmailKind kind, string? languageCode, CancellationToken cancellationToken) =>
        Set.AsNoTracking()
            .TagWith(Tag(nameof(FindNonTrackingAsync)))
            .FirstOrDefaultAsync(template => template.Kind == kind && template.LanguageCode == languageCode, cancellationToken);

    public Task<bool> HasEnabledAutoReplyAsync(string languageCode, CancellationToken cancellationToken) =>
        Set.TagWith(Tag(nameof(HasEnabledAutoReplyAsync)))
            .AnyAsync(
                template => template.Kind == ContactEmailKind.AutoReply && template.LanguageCode == languageCode && template.Enabled,
                cancellationToken);

    public Task<bool> AnyAsync(CancellationToken cancellationToken) =>
        Set.TagWith(Tag(nameof(AnyAsync))).AnyAsync(cancellationToken);
}
