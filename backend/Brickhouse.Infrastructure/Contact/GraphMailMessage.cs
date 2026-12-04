using System.Net;
using Brickhouse.Domain.Contact;

namespace Brickhouse.Infrastructure.Contact;

/// <summary>
/// The <c>sendMail</c> request for a contact request: to the configured recipients, Reply-To the
/// visitor (so the site owner just presses Reply), a Dutch subject and an HTML body in which every
/// visitor value is HTML-encoded.
/// </summary>
internal static class GraphMailMessage
{
    public const string SubjectPrefix = "Nieuw contactbericht van ";
    public const string NoPhone = "(niet opgegeven)";

    private const string HtmlContentType = "HTML";
    private const string LineBreak = "<br>";

    public static GraphSendMailBody Create(ContactRequest request, GraphMailOptions options) => new(
        new GraphMessage(
            SubjectPrefix + request.Name,
            new GraphItemBody(HtmlContentType, HtmlBody(request)),
            [.. options.RecipientAddresses.Select(address => new GraphRecipient(new GraphEmailAddress(address, null)))],
            [new GraphRecipient(new GraphEmailAddress(request.Email, request.Name))]),
        SaveToSentItems: true);

    private static string HtmlBody(ContactRequest request)
    {
        (string Label, string Value)[] details =
        [
            ("Naam", request.Name),
            ("E-mail", request.Email),
            ("Telefoon", request.Phone ?? NoPhone),
            ("Pagina", request.PagePath),
            ("Taal", request.Language),
            ("Tijdstip", ContactRequestTime.ToLocalText(request.CreatedAt)),
        ];
        var rows = details.Select(detail => $"<p><strong>{detail.Label}:</strong> {Encode(detail.Value)}</p>");
        var message = Encode(request.Message).ReplaceLineEndings(LineBreak);
        return $"{string.Concat(rows)}<p><strong>Bericht:</strong>{LineBreak}{message}</p>";
    }

    private static string Encode(string value) => WebUtility.HtmlEncode(value);
}

/// <summary>The JSON body of <c>POST /v1.0/users/{mailbox}/sendMail</c>, serialised in camelCase.</summary>
internal sealed record GraphSendMailBody(GraphMessage Message, bool SaveToSentItems);

internal sealed record GraphMessage(
    string Subject, GraphItemBody Body, IReadOnlyList<GraphRecipient> ToRecipients, IReadOnlyList<GraphRecipient> ReplyTo);

internal sealed record GraphItemBody(string ContentType, string Content);

internal sealed record GraphRecipient(GraphEmailAddress EmailAddress);

internal sealed record GraphEmailAddress(string Address, string? Name);
