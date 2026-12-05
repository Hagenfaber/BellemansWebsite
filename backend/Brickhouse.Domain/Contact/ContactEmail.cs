namespace Brickhouse.Domain.Contact;

/// <summary>A mailbox with a display name.</summary>
public sealed record ContactEmailAddress(string Address, string Name);

/// <summary>A subject and HTML body: a template's, or one rendered from it.</summary>
public sealed record ContactEmailContent(string Subject, string Html);

/// <summary>
/// One e-mail as the domain composed it: what it is, its rendered content and who it goes to. The
/// sender only addresses and transports it.
/// </summary>
/// <param name="To">The visitor for an automatic reply; null sends it to the configured recipients.</param>
/// <param name="ReplyTo">The visitor for a notification, so the site owner can just press Reply.</param>
/// <param name="RequestId">The contact request it belongs to; null for a test e-mail.</param>
/// <param name="PersonalData">The values a provider's text must not carry into a log.</param>
public sealed record ContactEmail(
    ContactEmailKind Kind,
    string Subject,
    string Html,
    ContactEmailAddress? To,
    ContactEmailAddress? ReplyTo,
    Guid? RequestId,
    IReadOnlyList<string?> PersonalData)
{
    /// <summary>The e-mail of <paramref name="kind"/> for a stored request.</summary>
    public static ContactEmail For(ContactRequest request, ContactEmailKind kind, ContactEmailContent content)
    {
        var visitor = new ContactEmailAddress(request.Email, request.Name);
        var toVisitor = kind == ContactEmailKind.AutoReply;
        return new ContactEmail(
            kind, content.Subject, content.Html, toVisitor ? visitor : null, toVisitor ? null : visitor, request.Id, request.PersonalData);
    }

    /// <summary>A test e-mail: always to the configured recipients, never to a visitor, without Reply-To.</summary>
    public static ContactEmail Test(ContactEmailKind kind, ContactEmailContent content, IReadOnlyList<string?> personalData) =>
        new(kind, content.Subject, content.Html, null, null, null, personalData);

    /// <summary><paramref name="text"/> without the visitor's details, for logging and storing.</summary>
    public string? Redact(string? text) => ContactRedaction.Redact(text, PersonalData);
}
