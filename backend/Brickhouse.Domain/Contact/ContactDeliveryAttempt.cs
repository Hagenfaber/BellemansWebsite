using Shared.Domain;

namespace Brickhouse.Domain.Contact;

/// <summary>One try to deliver a <see cref="ContactRequest"/>, with what the provider answered.</summary>
public sealed class ContactDeliveryAttempt : Entity
{
    public Guid ContactRequestId { get; private set; }

    /// <summary>Which of the request's e-mails this attempt tried to send.</summary>
    public ContactEmailKind Kind { get; private set; }

    public DateTime At { get; private set; }
    public bool Success { get; private set; }

    /// <summary>The provider's HTTP status; null on a timeout or network error.</summary>
    public int? StatusCode { get; private set; }

    /// <summary>The provider's answer or the error, at most <see cref="ContactTexts.MaxLength"/> characters.</summary>
    public string? ResponseText { get; private set; }

    public int DurationMs { get; private set; }
    public ContactDeliveryErrorKind ErrorKind { get; private set; }

    private ContactDeliveryAttempt()
    {
    }

    internal static ContactDeliveryAttempt Create(
        Guid contactRequestId, ContactEmailKind kind, ContactDeliveryResult result, DateTime at) => new()
        {
            Id = Guid.CreateVersion7(),
            ContactRequestId = contactRequestId,
            Kind = kind,
            At = at,
            Success = result.IsSuccess,
            StatusCode = result.StatusCode,
            ResponseText = ContactTexts.ForStorage(result.ResponseText),
            DurationMs = (int)Math.Round(result.Duration.TotalMilliseconds),
            ErrorKind = result.ErrorKind,
        };
}
