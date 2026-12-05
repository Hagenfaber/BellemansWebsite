using Brickhouse.Domain.Activity;
using Brickhouse.Domain.Languages;
using Brickhouse.Domain.Publishing;
using JV.ResultUtilities;

namespace Brickhouse.Domain.Contact;

/// <summary>A template as the admin edits it; <see cref="IsDefault"/> only for the built-in notification.</summary>
public sealed record ContactEmailTemplateView(
    ContactEmailKind Kind,
    string? LanguageCode,
    bool Enabled,
    string Subject,
    string Html,
    bool IsDefault,
    DateTime? UpdatedAt,
    string? UpdatedBy)
{
    public static ContactEmailTemplateView Of(ContactEmailTemplate template) => new(
        template.Kind, template.LanguageCode, template.Enabled, template.Subject, template.Html, false, template.UpdatedAt, template.UpdatedBy);
}

/// <summary>The notification and one automatic reply per site language, in language order.</summary>
public sealed record ContactEmailTemplateOverview(
    ContactEmailTemplateView Notification, IReadOnlyList<ContactEmailTemplateView> AutoReplies);

/// <summary>
/// Content admins edit, preview and test the contact e-mails. Changes are only registered; the request's
/// transaction saves them.
/// </summary>
public sealed class ContactEmailTemplateService(
    IContactEmailTemplateRepository templates,
    ILanguageRepository languages,
    ContactEmailComposer composer,
    IContactEmailSender sender,
    ActivityLog activity,
    TimeProvider time)
{
    private static readonly ContactEmailTemplateView DefaultNotification = new(
        ContactEmailKind.Notification, null, true, ContactEmailDefaults.NotificationSubject, ContactEmailDefaults.NotificationHtml,
        IsDefault: true, null, null);

    public async Task<ContactEmailTemplateOverview> GetAsync(CancellationToken cancellationToken)
    {
        var stored = await templates.GetAllNonTrackingAsync(cancellationToken);
        var siteLanguages = await languages.ListNonTrackingAsync(cancellationToken);
        var notification = stored.Find(template => template.Kind == ContactEmailKind.Notification);
        var autoReplies = siteLanguages.Select(language => AutoReplyView(stored, language.Code)).ToList();
        return new ContactEmailTemplateOverview(
            notification is null ? DefaultNotification : ContactEmailTemplateView.Of(notification), autoReplies);
    }

    public async Task<Result<ContactEmailTemplateView>> SaveNotificationAsync(
        string? subject, string? html, Edit edit, CancellationToken cancellationToken)
    {
        var existing = await templates.FindAsync(ContactEmailKind.Notification, null, cancellationToken);
        var saved = existing is null
            ? ContactEmailTemplate.CreateNotification(subject, html, edit)
            : Updated(existing, enabled: true, subject, html, edit);
        return Store(saved, edit);
    }

    /// <summary>Deletes the stored notification, so the built-in one applies again; nothing stored is fine.</summary>
    public async Task ResetNotificationAsync(Edit edit, CancellationToken cancellationToken)
    {
        var existing = await templates.FindAsync(ContactEmailKind.Notification, null, cancellationToken);
        if (existing is null)
        {
            return;
        }

        templates.Delete(existing);
        activity.Record(ActivityActions.ContactEmailReset, Target(ContactEmailKind.Notification, null), edit);
    }

    public async Task<Result<ContactEmailTemplateView>> SaveAutoReplyAsync(
        string languageCode, bool enabled, string? subject, string? html, Edit edit, CancellationToken cancellationToken)
    {
        if (!await languages.ExistsByCodeAsync(languageCode, cancellationToken))
        {
            return Result.Error(ValidationKeys.ContactEmail.LanguageUnknown, languageCode);
        }

        var existing = await templates.FindAsync(ContactEmailKind.AutoReply, languageCode, cancellationToken);
        var saved = existing is null
            ? ContactEmailTemplate.CreateAutoReply(languageCode, enabled, subject, html, edit)
            : Updated(existing, enabled, subject, html, edit);
        return Store(saved, edit);
    }

    /// <summary>
    /// The subject and HTML rendered with the sample request, as typed (not saved). Inline images stay
    /// data URIs: only the sender turns them into attachments.
    /// </summary>
    public Result<ContactEmailContent> Preview(string? subject, string? html)
    {
        var validation = ContactEmailTemplate.ValidatePlaceholders(subject, html);
        if (validation.IsFailure)
        {
            return validation;
        }

        var template = new ContactEmailContent(subject ?? string.Empty, html ?? string.Empty);
        return ContactEmailRenderer.Render(template, ContactEmailDefaults.SampleRequest(Now()));
    }

    /// <summary>
    /// Sends the saved template, rendered with the sample request, to the configured recipients (never to
    /// a visitor) and answers what the provider said.
    /// </summary>
    public async Task<Result<ContactDeliveryResult>> SendTestAsync(
        ContactEmailKind kind, string? languageCode, Edit edit, CancellationToken cancellationToken)
    {
        var (found, template) = await SavedAsync(kind, languageCode, cancellationToken);
        if (found.IsFailure)
        {
            return found;
        }

        var sample = ContactEmailDefaults.SampleRequest(Now());
        var email = ContactEmail.Test(kind, ContactEmailRenderer.Render(template, sample), sample.PersonalData);
        var result = await sender.SendAsync(email, cancellationToken);
        activity.Record(ActivityActions.ContactEmailTested, Target(kind, languageCode), edit);
        return result;
    }

    private async Task<Result<ContactEmailContent>> SavedAsync(
        ContactEmailKind kind, string? languageCode, CancellationToken cancellationToken)
    {
        if (kind == ContactEmailKind.Notification)
        {
            return await composer.NotificationAsync(cancellationToken);
        }

        var code = languageCode ?? string.Empty;
        var stored = await templates.FindNonTrackingAsync(ContactEmailKind.AutoReply, code, cancellationToken);
        if (stored is null || stored.Subject.Length == 0 || string.IsNullOrWhiteSpace(stored.Html))
        {
            return Result.Error(ValidationKeys.ContactEmail.NotSaved, code);
        }

        return new ContactEmailContent(stored.Subject, stored.Html);
    }

    private static Result<ContactEmailTemplate> Updated(
        ContactEmailTemplate template, bool enabled, string? subject, string? html, Edit edit)
    {
        var updated = template.Update(enabled, subject, html, edit);
        if (updated.IsFailure)
        {
            return updated;
        }

        return template;
    }

    private Result<ContactEmailTemplateView> Store(Result<ContactEmailTemplate> saved, Edit edit)
    {
        var (result, template) = saved;
        if (result.IsFailure)
        {
            return result;
        }

        templates.Save(template);
        activity.Record(ActivityActions.ContactEmailUpdated, Target(template.Kind, template.LanguageCode), edit);
        return ContactEmailTemplateView.Of(template);
    }

    private static ContactEmailTemplateView AutoReplyView(List<ContactEmailTemplate> stored, string languageCode)
    {
        var template = stored.Find(candidate => candidate.Kind == ContactEmailKind.AutoReply && candidate.LanguageCode == languageCode);
        return template is null
            ? new ContactEmailTemplateView(ContactEmailKind.AutoReply, languageCode, false, string.Empty, string.Empty, false, null, null)
            : ContactEmailTemplateView.Of(template);
    }

    /// <summary>The activity feed's label: which e-mail, never its content.</summary>
    private static ActivityTarget Target(ContactEmailKind kind, string? languageCode) =>
        new(ActivityTargets.ContactEmail, null, kind == ContactEmailKind.Notification ? "Notification e-mail" : $"Auto-reply ({languageCode})");

    private DateTime Now() => time.GetUtcNow().UtcDateTime;
}
