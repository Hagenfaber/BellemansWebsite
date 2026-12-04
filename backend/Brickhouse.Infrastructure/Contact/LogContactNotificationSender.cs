using Brickhouse.Domain.Contact;
using Microsoft.Extensions.Logging;

namespace Brickhouse.Infrastructure.Contact;

/// <summary>
/// The development and test sender: it sends no email, logs that the request was delivered (by id
/// only) and succeeds, so the whole flow can be exercised without a mailbox.
/// </summary>
public sealed class LogContactNotificationSender(ILogger<LogContactNotificationSender> logger) : IContactNotificationSender
{
    public const string ResponseText = "Logged only: the Log sender sends no email.";

    public Task<ContactDeliveryResult> SendAsync(ContactRequest request, CancellationToken cancellationToken)
    {
        logger.LogInformation(
            "Contact request {ContactRequestId} was delivered to the log; the Log sender sends no email.", request.Id);
        return Task.FromResult(ContactDeliveryResult.Success(null, ResponseText, TimeSpan.Zero));
    }
}
