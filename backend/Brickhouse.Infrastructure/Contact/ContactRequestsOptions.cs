namespace Brickhouse.Infrastructure.Contact;

/// <summary>
/// The <c>ContactRequests</c> configuration section: which sender delivers contact requests, how often
/// the delivery job runs, and how long requests are kept.
/// </summary>
public sealed class ContactRequestsOptions
{
    public const string SectionName = "ContactRequests";

    /// <summary><see cref="ContactSenderKind.Log"/> unless configured, so no environment emails by accident.</summary>
    public ContactSenderKind Sender { get; set; } = ContactSenderKind.Log;

    /// <summary>Requests older than this many days are deleted, with their attempts, by a daily job.</summary>
    public int RetentionDays { get; set; } = 90;

    /// <summary>The pause between two runs of the delivery job.</summary>
    public int DispatchIntervalSeconds { get; set; } = 10;

    /// <summary>The least time between the start of two sends; requests are sent one at a time.</summary>
    public int SendSpacingMilliseconds { get; set; } = 1000;

    public GraphMailOptions Graph { get; set; } = new();

    public TimeSpan DispatchInterval => TimeSpan.FromSeconds(DispatchIntervalSeconds);

    public TimeSpan SendSpacing => TimeSpan.FromMilliseconds(SendSpacingMilliseconds);
}

/// <summary>How contact requests reach the site owner (<c>ContactRequests:Sender</c>).</summary>
public enum ContactSenderKind
{
    /// <summary>Logs that a request was delivered and sends nothing: development and tests.</summary>
    Log,

    /// <summary>Emails the recipients through Microsoft Graph from a Microsoft 365 mailbox.</summary>
    Graph,
}
