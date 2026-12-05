using Shared.Database;

namespace Brickhouse.Domain.Contact;

public interface IContactEmailTemplateRepository : IBaseRepository<ContactEmailTemplate>
{
    /// <summary>The stored template of <paramref name="kind"/> (in <paramref name="languageCode"/> for an automatic reply), tracked.</summary>
    Task<ContactEmailTemplate?> FindAsync(ContactEmailKind kind, string? languageCode, CancellationToken cancellationToken);

    /// <summary>The same, read-only.</summary>
    Task<ContactEmailTemplate?> FindNonTrackingAsync(ContactEmailKind kind, string? languageCode, CancellationToken cancellationToken);

    /// <summary>Whether an enabled automatic reply exists in <paramref name="languageCode"/>.</summary>
    Task<bool> HasEnabledAutoReplyAsync(string languageCode, CancellationToken cancellationToken);

    /// <summary>Whether any template is stored at all.</summary>
    Task<bool> AnyAsync(CancellationToken cancellationToken);
}
