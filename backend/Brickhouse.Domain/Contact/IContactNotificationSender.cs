namespace Brickhouse.Domain.Contact;

/// <summary>
/// Tells the site owner about a contact request, by email or otherwise. An implementation reports every
/// failure as a <see cref="ContactDeliveryResult"/> instead of throwing, classified as transient or
/// permanent, and never logs the visitor's name, email, phone or message.
/// </summary>
public interface IContactNotificationSender
{
    Task<ContactDeliveryResult> SendAsync(ContactRequest request, CancellationToken cancellationToken);
}
