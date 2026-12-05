using Brickhouse.Domain.Contact;
using Brickhouse.Domain.Languages;
using Brickhouse.Domain.Publishing;
using JV.ResultUtilities;

namespace Brickhouse.Domain.Seeding;

/// <summary>
/// Seeds the contact e-mail templates of <c>contact-emails.json</c>, like the pages: only into a site
/// that has no template at all, so an admin's edits are never overwritten. Runs after the languages;
/// an automatic reply in a language the site does not have, or an invalid template, is rejected.
/// </summary>
public sealed class ContactEmailSeeder(
    IContactEmailTemplateRepository templates, ILanguageRepository languages, TimeProvider time)
{
    private const string Subject = "contact-emails";

    public async Task SeedAsync(ContactEmailsSeed? seed, SeedReport report, CancellationToken cancellationToken)
    {
        if (seed is null || await templates.AnyAsync(cancellationToken))
        {
            return;
        }

        var edit = new Edit(Edit.SeedUser, time.GetUtcNow().UtcDateTime);
        if (seed.Notification is { } notification)
        {
            Store(ContactEmailTemplate.CreateNotification(notification.Subject, notification.Html, edit), $"{Subject}:notification", report);
        }

        var seeded = new HashSet<string>(StringComparer.Ordinal);
        foreach (var autoReply in seed.AutoReplies)
        {
            var code = autoReply.LanguageCode ?? string.Empty;
            var created = await CreateAutoReplyAsync(autoReply, code, seeded, edit, cancellationToken);
            Store(created, $"{Subject}:autoReply:{code}", report);
            seeded.Add(code);
        }
    }

    private async Task<Result<ContactEmailTemplate>> CreateAutoReplyAsync(
        ContactEmailSeed seed, string code, HashSet<string> seeded, Edit edit, CancellationToken cancellationToken)
    {
        if (seeded.Contains(code) || !await languages.ExistsByCodeAsync(code, cancellationToken))
        {
            return Result.Error(ValidationKeys.ContactEmail.LanguageUnknown, code);
        }

        return ContactEmailTemplate.CreateAutoReply(code, seed.Enabled, seed.Subject, seed.Html, edit);
    }

    private void Store(Result<ContactEmailTemplate> created, string subject, SeedReport report)
    {
        var (result, template) = created;
        if (result.IsFailure)
        {
            report.Reject(subject, result.ValidationMessages.Select(message => message.TranslationKey));
            return;
        }

        templates.Save(template);
        report.ContactEmailTemplateAdded();
    }
}
