using Brickhouse.Domain.Publishing;
using JV.ResultUtilities;
using JV.ResultUtilities.Extensions;
using Shared.Domain;

namespace Brickhouse.Domain.Contact;

/// <summary>
/// The subject and HTML of one contact e-mail as a content admin wrote them: the notification (one, for
/// every language, always enabled) or the automatic reply in one language (enabled or not). The HTML is
/// trusted content-admin input and is not sanitised.
/// </summary>
public sealed class ContactEmailTemplate : Entity
{
    public const int SubjectMaxLength = 200;

    /// <summary>Large, because inline images travel inside the HTML as data URIs.</summary>
    public const int HtmlMaxLength = 200_000;

    public ContactEmailKind Kind { get; private set; }

    /// <summary>The automatic reply's language; null for the notification.</summary>
    public string? LanguageCode { get; private set; }

    public bool Enabled { get; private set; }
    public string Subject { get; private set; } = string.Empty;
    public string Html { get; private set; } = string.Empty;
    public DateTime UpdatedAt { get; private set; }
    public string UpdatedBy { get; private set; } = string.Empty;

    private ContactEmailTemplate()
    {
    }

    public static Result<ContactEmailTemplate> CreateNotification(string? subject, string? html, Edit edit) =>
        Create(ContactEmailKind.Notification, null, enabled: true, subject, html, edit);

    public static Result<ContactEmailTemplate> CreateAutoReply(
        string languageCode, bool enabled, string? subject, string? html, Edit edit) =>
        Create(ContactEmailKind.AutoReply, languageCode, enabled, subject, html, edit);

    /// <summary>Replaces the content; a notification stays enabled whatever <paramref name="enabled"/> says.</summary>
    public Result Update(bool enabled, string? subject, string? html, Edit edit)
    {
        var isEnabled = enabled || Kind == ContactEmailKind.Notification;
        var validation = Validate(isEnabled, subject, html);
        if (validation.IsFailure)
        {
            return validation;
        }

        Apply(isEnabled, subject, html, edit);
        return Result.Ok();
    }

    /// <summary>
    /// Checks a subject and HTML: both required when <paramref name="enabled"/>, and whenever they are
    /// filled in, at most their maximum length and without unknown placeholders.
    /// </summary>
    public static Result Validate(bool enabled, string? subject, string? html) =>
        new[] { ValidateSubject(enabled, subject ?? string.Empty), ValidateHtml(enabled, html ?? string.Empty) }.MergeResults();

    /// <summary>Only the placeholders, for a preview of what is being typed.</summary>
    public static Result ValidatePlaceholders(string? subject, string? html) =>
        new[]
        {
            Unknown(subject ?? string.Empty, ValidationKeys.ContactEmail.SubjectPlaceholderUnknown),
            Unknown(html ?? string.Empty, ValidationKeys.ContactEmail.HtmlPlaceholderUnknown),
        }.MergeResults();

    private static Result<ContactEmailTemplate> Create(
        ContactEmailKind kind, string? languageCode, bool enabled, string? subject, string? html, Edit edit)
    {
        var validation = Validate(enabled, subject, html);
        if (validation.IsFailure)
        {
            return validation;
        }

        var template = new ContactEmailTemplate { Id = Guid.CreateVersion7(), Kind = kind, LanguageCode = languageCode };
        template.Apply(enabled, subject, html, edit);
        return template;
    }

    private void Apply(bool enabled, string? subject, string? html, Edit edit)
    {
        Enabled = enabled;
        Subject = (subject ?? string.Empty).Trim();
        Html = html ?? string.Empty;
        UpdatedAt = edit.At;
        UpdatedBy = edit.User;
    }

    private static Result ValidateSubject(bool enabled, string subject)
    {
        var trimmed = subject.Trim();
        if (trimmed.Length == 0)
        {
            return enabled ? Result.Error(ValidationKeys.ContactEmail.SubjectRequired) : Result.Ok();
        }

        if (trimmed.Length > SubjectMaxLength)
        {
            return Result.Error(ValidationKeys.ContactEmail.SubjectTooLong, SubjectMaxLength);
        }

        return Unknown(trimmed, ValidationKeys.ContactEmail.SubjectPlaceholderUnknown);
    }

    private static Result ValidateHtml(bool enabled, string html)
    {
        if (string.IsNullOrWhiteSpace(html))
        {
            return enabled ? Result.Error(ValidationKeys.ContactEmail.HtmlRequired) : Result.Ok();
        }

        if (html.Length > HtmlMaxLength)
        {
            return Result.Error(ValidationKeys.ContactEmail.HtmlTooLong, HtmlMaxLength);
        }

        return Unknown(html, ValidationKeys.ContactEmail.HtmlPlaceholderUnknown);
    }

    private static Result Unknown(string template, JV.ResultUtilities.ValidationMessage.ValidationKeyDefinition key) =>
        ContactEmailRenderer.UnknownPlaceholders(template)
            .Select(placeholder => Result.Error(key, placeholder))
            .Prepend(Result.Ok())
            .MergeResults();
}
