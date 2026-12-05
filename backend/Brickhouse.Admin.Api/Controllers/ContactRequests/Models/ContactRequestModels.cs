using System.ComponentModel;
using System.Diagnostics.CodeAnalysis;
using Brickhouse.Domain.Contact;
using DeliveryAttempt = Brickhouse.Domain.Contact.ContactDeliveryAttempt;

namespace Brickhouse.Admin.Api.Controllers.ContactRequests.Models;

/// <summary>One row of the messages list.</summary>
public class ContactRequestSummary
{
    [SetsRequiredMembers]
    protected ContactRequestSummary(ContactRequest request)
    {
        Id = request.Id;
        CreatedAt = request.CreatedAt;
        Name = request.Name;
        Email = request.Email;
        Status = request.Notification.Status;
        Attempts = request.Notification.Attempts;
        LastError = request.Notification.LastError;
        SentAt = request.Notification.SentAt;
        NextAttemptAt = request.Notification.NextAttemptAt;
        AutoReplyStatus = request.AutoReply?.Status;
    }

    public required Guid Id { get; init; }
    public required DateTime CreatedAt { get; init; }
    public required string Name { get; init; }
    public required string Email { get; init; }

    [Description("The notification to the site owner: pending, sent or failed.")]
    public required ContactRequestStatus Status { get; init; }

    [Description("Notification attempts so far, retries by an admin included.")]
    public required int Attempts { get; init; }

    [Description("What went wrong on the notification's last failed attempt; null once sent.")]
    public required string? LastError { get; init; }

    public required DateTime? SentAt { get; init; }

    [Description("When a pending notification is tried next; null when sent or failed.")]
    public required DateTime? NextAttemptAt { get; init; }

    [Description("The automatic reply to the visitor: pending, sent or failed; null when the request gets none.")]
    public required ContactRequestStatus? AutoReplyStatus { get; init; }

    public static ContactRequestSummary Map(ContactRequest request) => new(request);
}

/// <summary>A message with its contact details and every delivery attempt, oldest first.</summary>
public sealed class ContactRequestDetail : ContactRequestSummary
{
    [SetsRequiredMembers]
    private ContactRequestDetail(ContactRequest request)
        : base(request)
    {
        Phone = request.Phone;
        Message = request.Message;
        Language = request.Language;
        PagePath = request.PagePath;
        AutoReply = request.AutoReply is null ? null : ContactAutoReplyDelivery.Map(request.AutoReply);
        DeliveryAttempts = [.. request.DeliveryAttempts.OrderBy(attempt => attempt.At).Select(ContactDeliveryAttempt.Map)];
    }

    public required string? Phone { get; init; }
    public required string Message { get; init; }
    public required string Language { get; init; }
    public required string PagePath { get; init; }

    [Description("The automatic reply to the visitor; null when no enabled one existed in the request's language when it arrived.")]
    public required ContactAutoReplyDelivery? AutoReply { get; init; }

    [Description("Every attempt at either e-mail, oldest first.")]
    public required IReadOnlyList<ContactDeliveryAttempt> DeliveryAttempts { get; init; }

    public static new ContactRequestDetail Map(ContactRequest request) => new(request);
}

/// <summary>Where the automatic reply to the visitor stands; the same state machine as the notification.</summary>
public sealed class ContactAutoReplyDelivery
{
    [Description("pending, sent or failed.")]
    public required ContactRequestStatus Status { get; init; }

    [Description("Attempts so far, retries by an admin included.")]
    public required int Attempts { get; init; }

    [Description("What went wrong on the last failed attempt; null once sent.")]
    public required string? LastError { get; init; }

    public required DateTime? SentAt { get; init; }

    [Description("When a pending reply is tried next; null when sent or failed.")]
    public required DateTime? NextAttemptAt { get; init; }

    public static ContactAutoReplyDelivery Map(ContactDelivery delivery) => new()
    {
        Status = delivery.Status,
        Attempts = delivery.Attempts,
        LastError = delivery.LastError,
        SentAt = delivery.SentAt,
        NextAttemptAt = delivery.NextAttemptAt,
    };
}

/// <summary>One delivery attempt and the provider's answer.</summary>
public sealed class ContactDeliveryAttempt
{
    [Description("notification (to the site owner) or autoReply (to the visitor).")]
    public required ContactEmailKind Kind { get; init; }

    public required DateTime At { get; init; }
    public required bool Success { get; init; }

    [Description("The provider's HTTP status; null on a timeout or network error.")]
    public required int? StatusCode { get; init; }

    [Description("The provider's answer or the error, with the visitor's details redacted; at most 2000 characters.")]
    public required string? ResponseText { get; init; }

    public required int DurationMs { get; init; }

    [Description("none, transient (retried) or permanent (failed at once).")]
    public required ContactDeliveryErrorKind ErrorKind { get; init; }

    public static ContactDeliveryAttempt Map(DeliveryAttempt attempt) => new()
    {
        Kind = attempt.Kind,
        At = attempt.At,
        Success = attempt.Success,
        StatusCode = attempt.StatusCode,
        ResponseText = attempt.ResponseText,
        DurationMs = attempt.DurationMs,
        ErrorKind = attempt.ErrorKind,
    };
}

/// <summary>A page of the messages list, newest first.</summary>
public sealed class ContactRequestPage
{
    [Description("How many requests match the filter in total.")]
    public required int Total { get; init; }

    public required IReadOnlyList<ContactRequestSummary> Items { get; init; }

    public static ContactRequestPage Map(ContactRequestList list) => new()
    {
        Total = list.Total,
        Items = [.. list.Items.Select(ContactRequestSummary.Map)],
    };
}

/// <summary>The counts behind the dashboard alert, and how long requests are kept.</summary>
public sealed class ContactRequestsSummary
{
    public required int Pending { get; init; }

    [Description("Requests whose notification needs an admin: show an alert when above 0.")]
    public required int Failed { get; init; }

    [Description("Requests older than this many days are deleted automatically.")]
    public required int RetentionDays { get; init; }

    public static ContactRequestsSummary Map(ContactRequestCounts counts, int retentionDays) => new()
    {
        Pending = counts.Pending,
        Failed = counts.Failed,
        RetentionDays = retentionDays,
    };
}
