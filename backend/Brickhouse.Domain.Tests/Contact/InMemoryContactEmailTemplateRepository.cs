using Brickhouse.Domain.Contact;
using Brickhouse.Domain.Tests.Fixtures;

namespace Brickhouse.Domain.Tests.Contact;

public sealed class InMemoryContactEmailTemplateRepository : InMemoryRepository<ContactEmailTemplate>, IContactEmailTemplateRepository
{
    public Task<ContactEmailTemplate?> FindAsync(ContactEmailKind kind, string? languageCode, CancellationToken cancellationToken) =>
        Task.FromResult(Items.Find(template => template.Kind == kind && template.LanguageCode == languageCode));

    public Task<ContactEmailTemplate?> FindNonTrackingAsync(
        ContactEmailKind kind, string? languageCode, CancellationToken cancellationToken) =>
        FindAsync(kind, languageCode, cancellationToken);

    public Task<bool> HasEnabledAutoReplyAsync(string languageCode, CancellationToken cancellationToken) =>
        Task.FromResult(Items.Exists(template =>
            template.Kind == ContactEmailKind.AutoReply && template.LanguageCode == languageCode && template.Enabled));

    public Task<bool> AnyAsync(CancellationToken cancellationToken) => Task.FromResult(Items.Count > 0);

    /// <summary>Stores an automatic reply as an admin saved it.</summary>
    public ContactEmailTemplate AddAutoReply(string languageCode, bool enabled = true, string subject = "Bedankt, {{name}}", string html = "<p>Hey {{name}}</p>")
    {
        var (result, template) = ContactEmailTemplate.CreateAutoReply(languageCode, enabled, subject, html, DomainFixtures.Edit());
        if (result.IsFailure)
        {
            throw new InvalidOperationException(result.ToString());
        }

        Items.Add(template);
        return template;
    }
}
