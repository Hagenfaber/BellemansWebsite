namespace Brickhouse.Domain.Contact;

/// <summary>
/// Turns a contact request into one of its e-mails with the template that applies at send time: the
/// stored notification or the built-in one, and the request's language's automatic reply while it is
/// stored and enabled.
/// </summary>
public sealed class ContactEmailComposer(IContactEmailTemplateRepository templates)
{
    /// <summary>The e-mail; null when it is an automatic reply whose template was disabled or deleted.</summary>
    public async Task<ContactEmail?> ComposeAsync(ContactRequest request, ContactEmailKind kind, CancellationToken cancellationToken)
    {
        var content = kind == ContactEmailKind.Notification
            ? await NotificationAsync(cancellationToken)
            : await EnabledAutoReplyAsync(request.Language, cancellationToken);
        if (content is null)
        {
            return null;
        }

        return ContactEmail.For(request, kind, ContactEmailRenderer.Render(content, request));
    }

    /// <summary>The stored notification's subject and HTML, or the built-in ones.</summary>
    public async Task<ContactEmailContent> NotificationAsync(CancellationToken cancellationToken)
    {
        var stored = await templates.FindNonTrackingAsync(ContactEmailKind.Notification, null, cancellationToken);
        return stored is null
            ? new ContactEmailContent(ContactEmailDefaults.NotificationSubject, ContactEmailDefaults.NotificationHtml)
            : new ContactEmailContent(stored.Subject, stored.Html);
    }

    private async Task<ContactEmailContent?> EnabledAutoReplyAsync(string languageCode, CancellationToken cancellationToken)
    {
        var stored = await templates.FindNonTrackingAsync(ContactEmailKind.AutoReply, languageCode, cancellationToken);
        return stored is { Enabled: true } ? new ContactEmailContent(stored.Subject, stored.Html) : null;
    }
}
