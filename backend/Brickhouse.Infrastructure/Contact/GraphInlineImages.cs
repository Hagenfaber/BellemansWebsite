using System.Text.RegularExpressions;

namespace Brickhouse.Infrastructure.Contact;

/// <summary>
/// Gmail and other clients block <c>data:</c> images, so every
/// <c>&lt;img src="data:image/(png|jpeg|gif|webp);base64,…"&gt;</c> becomes <c>src="cid:…"</c> with the
/// image as an inline Graph <c>fileAttachment</c>. The same image twice is attached once; base64 that does
/// not decode stays as it is.
/// </summary>
internal static partial class GraphInlineImages
{
    private const string ContentIdDomain = "contact-email";
    private const int MatchTimeoutMilliseconds = 2000;

    public static (string Html, IReadOnlyList<GraphFileAttachment> Attachments) Extract(string html)
    {
        var attachments = new List<GraphFileAttachment>();
        var byContent = new Dictionary<string, GraphFileAttachment>(StringComparer.Ordinal);
        var converted = DataImage().Replace(html, match =>
        {
            var attachment = AttachmentFor(match, attachments, byContent);
            return attachment is null
                ? match.Value
                : $"{match.Groups["prefix"].Value}{match.Groups["quote"].Value}cid:{attachment.ContentId}{match.Groups["quote"].Value}";
        });
        return (converted, attachments);
    }

    private static GraphFileAttachment? AttachmentFor(
        Match match, List<GraphFileAttachment> attachments, Dictionary<string, GraphFileAttachment> byContent)
    {
        var bytes = Decode(match.Groups["data"].Value);
        if (bytes is null)
        {
            return null;
        }

        var subtype = match.Groups["type"].Value.ToLowerInvariant();
        var contentBytes = Convert.ToBase64String(bytes);
        var key = $"{subtype}:{contentBytes}";
        if (byContent.TryGetValue(key, out var existing))
        {
            return existing;
        }

        var number = attachments.Count + 1;
        var attachment = new GraphFileAttachment(
            $"image{number}.{(subtype == "jpeg" ? "jpg" : subtype)}",
            $"image/{subtype}",
            contentBytes,
            $"image{number}@{ContentIdDomain}",
            IsInline: true);
        attachments.Add(attachment);
        byContent[key] = attachment;
        return attachment;
    }

    private static byte[]? Decode(string base64)
    {
        var compact = Whitespace().Replace(base64, string.Empty);
        var buffer = new byte[compact.Length];
        return compact.Length > 0 && Convert.TryFromBase64String(compact, buffer, out var written) ? buffer[..written] : null;
    }

    [GeneratedRegex(
        """(?<prefix><img\b[^>]*?\ssrc\s*=\s*)(?<quote>["'])data:image/(?<type>png|jpeg|gif|webp);base64,(?<data>[^"'>]*)\k<quote>""",
        RegexOptions.IgnoreCase | RegexOptions.CultureInvariant,
        MatchTimeoutMilliseconds)]
    private static partial Regex DataImage();

    [GeneratedRegex(@"\s+", RegexOptions.None, MatchTimeoutMilliseconds)]
    private static partial Regex Whitespace();
}
