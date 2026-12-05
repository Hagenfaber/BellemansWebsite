using Brickhouse.Domain.Contact;
using Brickhouse.Domain.Publishing;

namespace Brickhouse.Admin.Api.Tests.ContactRequests.Unit;

/// <summary>An <see cref="IContactEmailTemplateRepository"/> over a list, shared by every scope of a test.</summary>
internal sealed class InMemoryContactEmailTemplates : IContactEmailTemplateRepository
{
    public List<ContactEmailTemplate> Items { get; } = [];

    public void AddAutoReply(string languageCode, string subject, string html)
    {
        var (result, template) = ContactEmailTemplate.CreateAutoReply(
            languageCode, true, subject, html, new Edit("admin", ContactDeliveryHarness.Start.UtcDateTime));
        Items.Add(result.IsSuccessful ? template : throw new InvalidOperationException(result.ToString()));
    }

    public Task<ContactEmailTemplate?> GetAsync(Guid id, CancellationToken cancellationToken) =>
        Task.FromResult(Items.Find(template => template.Id == id));

    public Task<ContactEmailTemplate?> GetNonTrackingAsync(Guid id, CancellationToken cancellationToken) => GetAsync(id, cancellationToken);

    public Task<List<ContactEmailTemplate>> GetAllAsync(CancellationToken cancellationToken) => Task.FromResult(Items.ToList());

    public Task<List<ContactEmailTemplate>> GetAllNonTrackingAsync(CancellationToken cancellationToken) => GetAllAsync(cancellationToken);

    public void Save(ContactEmailTemplate entity) => Items.Add(entity);

    public void Delete(ContactEmailTemplate entity) => Items.Remove(entity);

    public Task<ContactEmailTemplate?> FindAsync(ContactEmailKind kind, string? languageCode, CancellationToken cancellationToken) =>
        Task.FromResult(Items.Find(template => template.Kind == kind && template.LanguageCode == languageCode));

    public Task<ContactEmailTemplate?> FindNonTrackingAsync(
        ContactEmailKind kind, string? languageCode, CancellationToken cancellationToken) =>
        FindAsync(kind, languageCode, cancellationToken);

    public Task<bool> HasEnabledAutoReplyAsync(string languageCode, CancellationToken cancellationToken) =>
        Task.FromResult(Items.Exists(template =>
            template.Kind == ContactEmailKind.AutoReply && template.LanguageCode == languageCode && template.Enabled));

    public Task<bool> AnyAsync(CancellationToken cancellationToken) => Task.FromResult(Items.Count > 0);
}
