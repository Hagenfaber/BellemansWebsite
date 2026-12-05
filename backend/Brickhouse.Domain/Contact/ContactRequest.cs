using Brickhouse.Domain.Pages;
using JV.ResultUtilities;
using Shared.Domain;

namespace Brickhouse.Domain.Contact;

/// <summary>
/// A message a visitor sent through the contact form. It is stored first and delivered afterwards, so
/// the message is safe even when email delivery fails; every attempt is kept with the provider's answer.
/// </summary>
/// <remarks>
/// Two e-mails follow from it, each with its own <see cref="ContactDelivery"/>: the notification to the
/// site owner, always, and the automatic reply to the visitor when an enabled template for their language
/// existed when the request arrived.
/// </remarks>
public sealed class ContactRequest : Entity
{
    public const int NameMaxLength = 200;
    public const int EmailMaxLength = 320;
    public const int PhoneMaxLength = 50;
    public const int MessageMaxLength = 5000;
    public const int LanguageMaxLength = Languages.Language.CodeMaxLength;
    public const int PagePathMaxLength = SitePaths.MaxLength;

    private readonly List<ContactDeliveryAttempt> _deliveryAttempts = [];

    public string Name { get; private set; } = string.Empty;
    public string Email { get; private set; } = string.Empty;
    public string? Phone { get; private set; }
    public string Message { get; private set; } = string.Empty;
    public string Language { get; private set; } = string.Empty;
    public string PagePath { get; private set; } = string.Empty;
    public DateTime CreatedAt { get; private set; }

    /// <summary>The e-mail to the site owner.</summary>
    public ContactDelivery Notification { get; private set; } = null!;

    /// <summary>The automatic reply to the visitor; null when the request gets none.</summary>
    public ContactDelivery? AutoReply { get; private set; }

    /// <summary>Loaded only where the attempts are shown; new attempts are added here.</summary>
    public IReadOnlyList<ContactDeliveryAttempt> DeliveryAttempts => _deliveryAttempts;

    /// <summary>The visitor's details, which a provider's text must never carry into a log.</summary>
    public IReadOnlyList<string?> PersonalData => [Name, Email, Phone, Message];

    private ContactRequest()
    {
    }

    /// <summary>
    /// Validates the submission and creates a request whose notification, and automatic reply when
    /// <paramref name="withAutoReply"/>, are pending and due at once.
    /// </summary>
    public static Result<ContactRequest> Create(ContactSubmission submission, DateTime now, bool withAutoReply = false)
    {
        var (validation, valid) = ContactSubmissionValidation.Validate(submission);
        if (validation.IsFailure)
        {
            return validation;
        }

        return new ContactRequest
        {
            Id = Guid.CreateVersion7(),
            Name = valid.Name!,
            Email = valid.Email!,
            Phone = valid.Phone,
            Message = valid.Message!,
            Language = valid.Language!,
            PagePath = valid.PagePath!,
            CreatedAt = now,
            Notification = ContactDelivery.DueAt(now),
            AutoReply = withAutoReply ? ContactDelivery.DueAt(now) : null,
        };
    }

    /// <summary>The delivery of one of the e-mails; null for an automatic reply the request does not get.</summary>
    public ContactDelivery? DeliveryOf(ContactEmailKind kind) =>
        kind == ContactEmailKind.Notification ? Notification : AutoReply;

    /// <summary>The e-mails due at <paramref name="now"/>, the notification first.</summary>
    public IReadOnlyList<ContactEmailKind> DueAt(DateTime now) =>
        [.. Enum.GetValues<ContactEmailKind>().Where(kind => DeliveryOf(kind)?.IsDueAt(now) == true)];

    public bool IsDueAt(DateTime now) => DueAt(now).Count > 0;

    /// <summary>Records an attempt at one e-mail and moves its delivery on: sent, retried later, or failed.</summary>
    public ContactDeliveryAttempt RecordAttempt(ContactEmailKind kind, ContactDeliveryResult result, DateTime at)
    {
        var delivery = DeliveryOf(kind)
            ?? throw new InvalidOperationException($"Contact request {Id} gets no {kind} e-mail.");
        var attempt = ContactDeliveryAttempt.Create(Id, kind, result, at);
        _deliveryAttempts.Add(attempt);
        delivery.Record(result, at);
        return attempt;
    }

    /// <summary>Queues every failed delivery again, due now, with a fresh retry schedule.</summary>
    public Result Retry(DateTime now)
    {
        var failed = Enum.GetValues<ContactEmailKind>().Select(DeliveryOf).Where(delivery => delivery?.IsFailed == true).ToList();
        if (failed.Count == 0)
        {
            return Result.Error(ValidationKeys.Contact.RetryNotAllowed, Notification.Status.ToString().ToLowerInvariant());
        }

        foreach (var delivery in failed)
        {
            delivery!.Requeue(now);
        }

        return Result.Ok();
    }

    /// <summary>
    /// <paramref name="text"/> with the visitor's name, email, phone and message replaced wherever they
    /// appear as a whole, so a provider's error that echoes them can be logged.
    /// </summary>
    public string? RedactPersonalData(string? text) => ContactRedaction.Redact(text, PersonalData);
}
