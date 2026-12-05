using Brickhouse.Domain.Contact;
using Microsoft.Extensions.Logging;

namespace Brickhouse.Infrastructure.Contact;

/// <summary>
/// The development and test sender: it sends no email, logs that the e-mail was delivered (by kind and
/// request id only, never the subject) and succeeds, so the whole flow can be exercised without a mailbox.
/// </summary>
public sealed class LogContactEmailSender(ILogger<LogContactEmailSender> logger) : IContactEmailSender
{
    public const string ResponseText = "Logged only: the Log sender sends no email.";

    public Task<ContactDeliveryResult> SendAsync(ContactEmail email, CancellationToken cancellationToken)
    {
        logger.LogInformation(
            "The {ContactEmailKind} e-mail of contact request {ContactRequestId} was delivered to the log; the Log sender sends no email.",
            email.Kind, email.RequestId);
        return Task.FromResult(ContactDeliveryResult.Success(null, ResponseText, TimeSpan.Zero));
    }
}
