using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Brickhouse.Infrastructure.Contact;

/// <summary>
/// Says at startup how contact requests will be delivered, and warns when <c>Graph</c> is selected with
/// settings missing: requests are still stored, but every delivery fails until they are set. Logs the
/// names of missing settings, never a value.
/// </summary>
public sealed class ContactNotificationsStartupCheck(
    IOptions<ContactRequestsOptions> options, ILogger<ContactNotificationsStartupCheck> logger)
{
    public void Run()
    {
        var settings = options.Value;
        if (settings.Sender != ContactSenderKind.Graph)
        {
            logger.LogInformation(
                "Contact requests use the {Sender} sender: they are stored and logged, no email is sent.", settings.Sender);
            return;
        }

        var missing = settings.Graph.MissingSettings();
        if (missing.Count > 0)
        {
            logger.LogWarning(
                "{Section}:Sender is Graph but these settings are missing: {MissingSettings}. Contact requests are stored, and every delivery fails until they are set.",
                ContactRequestsOptions.SectionName,
                string.Join(", ", missing.Select(name => $"{ContactRequestsOptions.SectionName}:Graph:{name}")));
            return;
        }

        logger.LogInformation(
            "Contact requests are emailed through Microsoft Graph to {RecipientCount} recipient(s).",
            settings.Graph.RecipientAddresses.Count);
    }
}
