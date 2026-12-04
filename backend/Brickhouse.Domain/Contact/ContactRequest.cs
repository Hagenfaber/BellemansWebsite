using System.Text.RegularExpressions;
using Brickhouse.Domain.Pages;
using JV.ResultUtilities;
using Shared.Domain;

namespace Brickhouse.Domain.Contact;

/// <summary>
/// A message a visitor sent through the contact form. It is stored first and delivered afterwards, so
/// the message is safe even when email delivery fails; every attempt is kept with the provider's answer.
/// </summary>
/// <remarks>
/// A pending request is delivered once <see cref="NextAttemptAt"/> has passed. Transient failures are
/// retried on <see cref="ContactRetrySchedule"/>; a permanent failure, or the last retry failing, makes
/// it <see cref="ContactRequestStatus.Failed"/> until an admin retries it.
/// </remarks>
public sealed class ContactRequest : Entity
{
    public const int NameMaxLength = 200;
    public const int EmailMaxLength = 320;
    public const int PhoneMaxLength = 50;
    public const int MessageMaxLength = 5000;
    public const int LanguageMaxLength = Languages.Language.CodeMaxLength;
    public const int PagePathMaxLength = SitePaths.MaxLength;

    private const string RedactedText = "[redacted]";
    private static readonly TimeSpan RedactionTimeout = TimeSpan.FromSeconds(1);

    private readonly List<ContactDeliveryAttempt> _deliveryAttempts = [];

    public string Name { get; private set; } = string.Empty;
    public string Email { get; private set; } = string.Empty;
    public string? Phone { get; private set; }
    public string Message { get; private set; } = string.Empty;
    public string Language { get; private set; } = string.Empty;
    public string PagePath { get; private set; } = string.Empty;
    public DateTime CreatedAt { get; private set; }
    public ContactRequestStatus Status { get; private set; }

    /// <summary>Every delivery attempt so far, the admin's retries included.</summary>
    public int Attempts { get; private set; }

    /// <summary>Failed attempts since the request arrived or an admin retried it; drives the retry schedule.</summary>
    public int ConsecutiveFailures { get; private set; }

    public DateTime? NextAttemptAt { get; private set; }
    public DateTime? SentAt { get; private set; }

    /// <summary>What went wrong on the last failed attempt; cleared once the request is sent.</summary>
    public string? LastError { get; private set; }

    /// <summary>Loaded only where the attempts are shown; new attempts are added here.</summary>
    public IReadOnlyList<ContactDeliveryAttempt> DeliveryAttempts => _deliveryAttempts;

    private ContactRequest()
    {
    }

    /// <summary>Validates the submission and creates a pending request that is due at once.</summary>
    public static Result<ContactRequest> Create(ContactSubmission submission, DateTime now)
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
            Status = ContactRequestStatus.Pending,
            NextAttemptAt = now,
        };
    }

    public bool IsDueAt(DateTime now) => Status == ContactRequestStatus.Pending && NextAttemptAt <= now;

    /// <summary>Records an attempt and moves the request on: sent, retried later, or failed.</summary>
    public ContactDeliveryAttempt RecordAttempt(ContactDeliveryResult result, DateTime at)
    {
        var attempt = ContactDeliveryAttempt.Create(Id, result, at);
        _deliveryAttempts.Add(attempt);
        Attempts++;
        if (result.IsSuccess)
        {
            MarkSent(at);
            return attempt;
        }

        RecordFailure(result, at);
        return attempt;
    }

    /// <summary>Queues a failed request again, due now, with a fresh retry schedule.</summary>
    public Result Retry(DateTime now)
    {
        if (Status != ContactRequestStatus.Failed)
        {
            return Result.Error(ValidationKeys.Contact.RetryNotAllowed, Status.ToString().ToLowerInvariant());
        }

        Status = ContactRequestStatus.Pending;
        NextAttemptAt = now;
        ConsecutiveFailures = 0;
        return Result.Ok();
    }

    /// <summary>
    /// <paramref name="text"/> with the visitor's name, email, phone and message replaced wherever they
    /// appear as a whole, so a provider's error that echoes them can be logged.
    /// </summary>
    public string? RedactPersonalData(string? text)
    {
        if (string.IsNullOrEmpty(text))
        {
            return text;
        }

        return new[] { Name, Email, Phone, Message }
            .Where(value => !string.IsNullOrEmpty(value))
            .OrderByDescending(value => value!.Length)
            .Aggregate(text, (redacted, value) => Replace(redacted, value!));
    }

    private void MarkSent(DateTime at)
    {
        Status = ContactRequestStatus.Sent;
        SentAt = at;
        NextAttemptAt = null;
        LastError = null;
    }

    private void RecordFailure(ContactDeliveryResult result, DateTime at)
    {
        ConsecutiveFailures++;
        LastError = ContactTexts.ForStorage(result.Describe());
        var delay = result.ErrorKind == ContactDeliveryErrorKind.Transient
            ? ContactRetrySchedule.DelayAfter(ConsecutiveFailures, result.RetryAfter)
            : null;
        if (delay is null)
        {
            Status = ContactRequestStatus.Failed;
            NextAttemptAt = null;
            return;
        }

        NextAttemptAt = at + delay;
    }

    private static string Replace(string text, string value) =>
        Regex.Replace(
            text,
            $@"(?<!\w){Regex.Escape(value)}(?!\w)",
            RedactedText,
            RegexOptions.IgnoreCase | RegexOptions.CultureInvariant,
            RedactionTimeout);
}
