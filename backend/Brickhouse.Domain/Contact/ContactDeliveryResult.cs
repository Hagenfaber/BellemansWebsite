namespace Brickhouse.Domain.Contact;

/// <summary>
/// What one delivery attempt through an <see cref="IContactNotificationSender"/> came to. The provider's
/// response text is kept to <see cref="ContactTexts.MaxLength"/> characters.
/// </summary>
public sealed record ContactDeliveryResult
{
    private ContactDeliveryResult(
        ContactDeliveryErrorKind errorKind, int? statusCode, string? responseText, TimeSpan duration, TimeSpan? retryAfter)
    {
        ErrorKind = errorKind;
        StatusCode = statusCode;
        ResponseText = ContactTexts.ForStorage(responseText);
        Duration = duration;
        RetryAfter = retryAfter;
    }

    public ContactDeliveryErrorKind ErrorKind { get; }

    /// <summary>The provider's HTTP status; null when no response arrived (timeout, network error).</summary>
    public int? StatusCode { get; }

    public string? ResponseText { get; private init; }

    public TimeSpan Duration { get; }

    /// <summary>The provider's <c>Retry-After</c>, the least a transient failure waits before the next attempt.</summary>
    public TimeSpan? RetryAfter { get; }

    public bool IsSuccess => ErrorKind == ContactDeliveryErrorKind.None;

    public static ContactDeliveryResult Success(int? statusCode, string? responseText, TimeSpan duration) =>
        new(ContactDeliveryErrorKind.None, statusCode, responseText, duration, null);

    public static ContactDeliveryResult Transient(
        int? statusCode, string? responseText, TimeSpan duration, TimeSpan? retryAfter = null) =>
        new(ContactDeliveryErrorKind.Transient, statusCode, responseText, duration, retryAfter);

    public static ContactDeliveryResult Permanent(int? statusCode, string? responseText, TimeSpan duration) =>
        new(ContactDeliveryErrorKind.Permanent, statusCode, responseText, duration, null);

    /// <summary>The same result with another response text, such as one with the visitor's details removed.</summary>
    public ContactDeliveryResult WithResponseText(string? responseText) =>
        this with { ResponseText = ContactTexts.ForStorage(responseText) };

    /// <summary>The error as the admin's list shows it: the status code (when there is one) and the provider's text.</summary>
    public string Describe()
    {
        var text = ResponseText ?? ErrorKind.ToString();
        return StatusCode is null ? text : $"HTTP {StatusCode}: {text}";
    }
}
