namespace Brickhouse.Infrastructure.Contact;

/// <summary>
/// What to check for the Graph and Entra ID error codes a misconfigured mailbox or app registration
/// produces, logged next to the code. docs/contact-delivery.md has the same table.
/// </summary>
internal static class GraphErrorHints
{
    public const string AccessDenied =
        "The app may only send as mailboxes inside its Exchange Online RBAC scope. Exchange applies a new or changed " +
        "role assignment after 30 minutes to 2 hours, so a 403 in the first hours after setup is most likely that " +
        "cache delay: wait and retry. Otherwise check the 'Application Mail.Send' role assignment and that " +
        "Test-ServicePrincipalAuthorization reports InScope True for the sender mailbox.";

    private const string General =
        "Check the ContactRequests:Graph settings against docs/contact-delivery.md.";

    private static readonly Dictionary<string, string> Hints = new(StringComparer.OrdinalIgnoreCase)
    {
        ["ErrorAccessDenied"] = AccessDenied,
        ["ErrorInvalidUser"] = "SenderMailbox is not a mailbox in this tenant.",
        ["MailboxNotEnabledForRESTAPI"] = "SenderMailbox has no Exchange Online mailbox (or it is not licensed).",
        ["ResourceNotFound"] = "SenderMailbox is not a mailbox in this tenant.",
        ["ErrorInvalidRecipients"] = "Check ContactRequests:Graph:Recipients.",
        ["InvalidAuthenticationToken"] = "Graph refused the token: check TenantId, and that the app registration is in the mailbox's tenant.",
        ["ErrorSendAsDenied"] = "The app may not send as SenderMailbox: check the Exchange Online RBAC scope.",
        ["ApplicationThrottled"] = "Microsoft Graph is throttling the app; the request is retried after Retry-After.",
        ["AADSTS7000215"] = "ClientSecret is wrong: use the secret's Value, not its Secret ID.",
        ["AADSTS7000222"] = "ClientSecret has expired: create a new secret and rotate it (docs/contact-delivery.md).",
        ["AADSTS700016"] = "ClientId is not an app registration in this tenant.",
        ["AADSTS90002"] = "TenantId is not a Microsoft Entra tenant.",
        ["AADSTS900023"] = "TenantId is not a valid tenant id or domain.",
        ["AADSTS700024"] = "The client assertion is invalid: check the system clock and the client secret.",
        ["AADSTS1002012"] = "The requested scope is invalid: GraphBaseUrl must be the Microsoft Graph root, such as https://graph.microsoft.com.",
    };

    /// <summary>The hint for a Graph or AADSTS code; for a 403 without a known code, the access-denied hint.</summary>
    public static string For(string? code, int? statusCode)
    {
        if (code is not null && Hints.TryGetValue(code, out var hint))
        {
            return hint;
        }

        return statusCode == 403 ? AccessDenied : General;
    }
}
