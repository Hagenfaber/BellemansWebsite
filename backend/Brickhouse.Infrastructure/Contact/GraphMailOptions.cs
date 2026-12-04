namespace Brickhouse.Infrastructure.Contact;

/// <summary>
/// <c>ContactRequests:Graph</c>: the Entra ID app registration that sends as <see cref="SenderMailbox"/>
/// through Microsoft Graph, and who receives the notifications. Nothing site-specific has a default;
/// <see cref="ClientSecret"/> belongs in the environment or a secret store, never in appsettings.
/// </summary>
public sealed class GraphMailOptions
{
    private const StringSplitOptions SplitOptions = StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries;
    private static readonly char[] RecipientSeparators = [',', ';'];

    /// <summary>The directory (tenant) id of the Microsoft 365 tenant.</summary>
    public string TenantId { get; set; } = string.Empty;

    /// <summary>The application (client) id of the app registration.</summary>
    public string ClientId { get; set; } = string.Empty;

    /// <summary>The client secret's value (not its id).</summary>
    public string ClientSecret { get; set; } = string.Empty;

    /// <summary>The mailbox the notifications are sent from, and where bounces arrive.</summary>
    public string SenderMailbox { get; set; } = string.Empty;

    /// <summary>
    /// The addresses that receive the notifications. An element may hold several, separated by commas or
    /// semicolons, so one environment variable can carry them all.
    /// </summary>
    public List<string> Recipients { get; set; } = [];

    public string AuthorityHost { get; set; } = "https://login.microsoftonline.com/";

    public string GraphBaseUrl { get; set; } = "https://graph.microsoft.com";

    /// <summary>How long one delivery (sign-in included) may take before it counts as a transient failure.</summary>
    public int TimeoutSeconds { get; set; } = 15;

    public TimeSpan Timeout => TimeSpan.FromSeconds(TimeoutSeconds);

    /// <summary>Every recipient address, split on commas and semicolons, trimmed, without blanks or duplicates.</summary>
    public IReadOnlyList<string> RecipientAddresses =>
    [
        .. Recipients
            .SelectMany(recipient => recipient.Split(RecipientSeparators, SplitOptions))
            .Distinct(StringComparer.OrdinalIgnoreCase),
    ];

    /// <summary>The names of the settings without which nothing can be sent; never their values.</summary>
    public IReadOnlyList<string> MissingSettings()
    {
        (string Name, string Value)[] required =
        [
            (nameof(TenantId), TenantId),
            (nameof(ClientId), ClientId),
            (nameof(ClientSecret), ClientSecret),
            (nameof(SenderMailbox), SenderMailbox),
        ];
        var missing = required.Where(setting => string.IsNullOrWhiteSpace(setting.Value)).Select(setting => setting.Name).ToList();
        if (RecipientAddresses.Count == 0)
        {
            missing.Add(nameof(Recipients));
        }

        return missing;
    }
}
