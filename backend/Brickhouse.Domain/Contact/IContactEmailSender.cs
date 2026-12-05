namespace Brickhouse.Domain.Contact;

/// <summary>
/// Addresses and transports a rendered <see cref="ContactEmail"/>, by email or otherwise. An
/// implementation reports every failure as a <see cref="ContactDeliveryResult"/> instead of throwing,
/// classified as transient or permanent, and never logs the subject or the visitor's name, email, phone
/// or message (<see cref="ContactEmail.Redact"/> removes them from a provider's text).
/// </summary>
public interface IContactEmailSender
{
    Task<ContactDeliveryResult> SendAsync(ContactEmail email, CancellationToken cancellationToken);
}
