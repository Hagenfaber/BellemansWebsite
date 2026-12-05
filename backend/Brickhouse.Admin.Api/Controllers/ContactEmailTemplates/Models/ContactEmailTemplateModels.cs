using System.ComponentModel;
using Brickhouse.Domain.Contact;

namespace Brickhouse.Admin.Api.Controllers.ContactEmailTemplates.Models;

/// <summary>The notification and the automatic replies, with the placeholders the templates may use.</summary>
public sealed class ContactEmailTemplatesResponse
{
    [Description("The placeholder names, such as name; write them as {{name}} (whitespace inside the braces is allowed).")]
    public required IReadOnlyList<string> Placeholders { get; init; }

    public required ContactEmailTemplateResponse Notification { get; init; }

    [Description("One automatic reply per site language, in language order (the default first).")]
    public required IReadOnlyList<ContactEmailTemplateResponse> AutoReplies { get; init; }

    public static ContactEmailTemplatesResponse Map(ContactEmailTemplateOverview overview) => new()
    {
        Placeholders = ContactEmailRenderer.Placeholders,
        Notification = ContactEmailTemplateResponse.Map(overview.Notification),
        AutoReplies = [.. overview.AutoReplies.Select(ContactEmailTemplateResponse.Map)],
    };
}

/// <summary>One template. An automatic reply that was never saved is disabled with an empty subject and HTML.</summary>
public sealed class ContactEmailTemplateResponse
{
    public required ContactEmailKind Kind { get; init; }

    [Description("The automatic reply's language; null for the notification.")]
    public required string? LanguageCode { get; init; }

    [Description("Always true for the notification.")]
    public required bool Enabled { get; init; }

    public required string Subject { get; init; }
    public required string Html { get; init; }

    [Description("True only for the built-in notification, which applies while none is saved.")]
    public required bool IsDefault { get; init; }

    public required DateTime? UpdatedAt { get; init; }
    public required string? UpdatedBy { get; init; }

    public static ContactEmailTemplateResponse Map(ContactEmailTemplateView view) => new()
    {
        Kind = view.Kind,
        LanguageCode = view.LanguageCode,
        Enabled = view.Enabled,
        Subject = view.Subject,
        Html = view.Html,
        IsDefault = view.IsDefault,
        UpdatedAt = view.UpdatedAt,
        UpdatedBy = view.UpdatedBy,
    };
}

public sealed class SaveNotificationTemplateRequest
{
    [Description("1–200 characters; may use placeholders.")]
    public required string? Subject { get; init; }

    [Description("1–200 000 characters of HTML; may use placeholders. Not sanitised.")]
    public required string? Html { get; init; }
}

public sealed class SaveAutoReplyTemplateRequest
{
    public required bool Enabled { get; init; }

    [Description("Required when enabled; validated whenever it is filled in.")]
    public required string? Subject { get; init; }

    [Description("Required when enabled; validated whenever it is filled in.")]
    public required string? Html { get; init; }
}

public sealed class PreviewContactEmailRequest
{
    public required ContactEmailKind Kind { get; init; }
    public required string? Subject { get; init; }
    public required string? Html { get; init; }
}

/// <summary>A template rendered with the sample message.</summary>
public sealed class ContactEmailPreviewResponse
{
    public required string Subject { get; init; }

    [Description("The rendered HTML; inline data images stay data URIs.")]
    public required string Html { get; init; }

    public static ContactEmailPreviewResponse Map(ContactEmailContent content) => new()
    {
        Subject = content.Subject,
        Html = content.Html,
    };
}

public sealed class TestContactEmailRequest
{
    public required ContactEmailKind Kind { get; init; }

    [Description("The automatic reply's language; ignored for the notification.")]
    public string? LanguageCode { get; init; }
}

/// <summary>What the e-mail provider answered to the test e-mail.</summary>
public sealed class TestContactEmailResponse
{
    public required bool Success { get; init; }

    [Description("The provider's HTTP status; null when it did not answer or the Log sender is configured.")]
    public required int? StatusCode { get; init; }

    public required string? ResponseText { get; init; }

    public static TestContactEmailResponse Map(ContactDeliveryResult result) => new()
    {
        Success = result.IsSuccess,
        StatusCode = result.StatusCode,
        ResponseText = result.ResponseText,
    };
}
