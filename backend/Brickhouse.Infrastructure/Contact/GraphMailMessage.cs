using System.Text.Json.Serialization;
using Brickhouse.Domain.Contact;

namespace Brickhouse.Infrastructure.Contact;

/// <summary>
/// The <c>sendMail</c> request for a rendered contact e-mail: a notification to the configured recipients,
/// Reply-To the visitor (so the site owner just presses Reply); an automatic reply to the visitor without
/// Reply-To, so an answer reaches the sender mailbox. Inline data images become inline attachments.
/// </summary>
internal static class GraphMailMessage
{
    private const string HtmlContentType = "HTML";

    public static GraphSendMailBody Create(ContactEmail email, GraphMailOptions options)
    {
        var (html, attachments) = GraphInlineImages.Extract(email.Html);
        IReadOnlyList<GraphRecipient> to = email.To is { } visitor
            ? [Recipient(visitor)]
            : [.. options.RecipientAddresses.Select(address => new GraphRecipient(new GraphEmailAddress(address, null)))];
        return new GraphSendMailBody(
            new GraphMessage(
                email.Subject,
                new GraphItemBody(HtmlContentType, html),
                to,
                email.ReplyTo is { } replyTo ? [Recipient(replyTo)] : null,
                attachments.Count > 0 ? attachments : null),
            SaveToSentItems: true);
    }

    private static GraphRecipient Recipient(ContactEmailAddress address) =>
        new(new GraphEmailAddress(address.Address, address.Name));
}

/// <summary>The JSON body of <c>POST /v1.0/users/{mailbox}/sendMail</c>, serialised in camelCase.</summary>
internal sealed record GraphSendMailBody(GraphMessage Message, bool SaveToSentItems);

internal sealed record GraphMessage(
    string Subject,
    GraphItemBody Body,
    IReadOnlyList<GraphRecipient> ToRecipients,
    IReadOnlyList<GraphRecipient>? ReplyTo,
    IReadOnlyList<GraphFileAttachment>? Attachments);

internal sealed record GraphItemBody(string ContentType, string Content);

internal sealed record GraphRecipient(GraphEmailAddress EmailAddress);

internal sealed record GraphEmailAddress(string Address, string? Name);

/// <summary>An attachment; inline ones are referenced from the HTML as <c>cid:{ContentId}</c>.</summary>
internal sealed record GraphFileAttachment(string Name, string ContentType, string ContentBytes, string ContentId, bool IsInline)
{
    [JsonPropertyName("@odata.type")]
    [JsonPropertyOrder(-1)]
    public string ODataType => "#microsoft.graph.fileAttachment";
}
