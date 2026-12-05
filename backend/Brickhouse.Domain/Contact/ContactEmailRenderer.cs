using System.Net;
using System.Text.RegularExpressions;

namespace Brickhouse.Domain.Contact;

/// <summary>
/// Fills a template's <c>{{placeholder}}</c>s with a contact request's values. Names are case-sensitive;
/// whitespace inside the braces is allowed (<c>{{ name }}</c>).
/// </summary>
/// <remarks>
/// In the HTML every value is HTML-encoded and the message's line breaks become <c>&lt;br&gt;</c>. The
/// subject is plain text: values go in as they are, and every line break in the result becomes a space,
/// so a value can never add a mail header. A placeholder that is not known stays as it is; saving a
/// template refuses one (<see cref="UnknownPlaceholders"/>).
/// </remarks>
public static partial class ContactEmailRenderer
{
    public const string Name = "name";
    public const string Email = "email";
    public const string Phone = "phone";
    public const string Message = "message";
    public const string Time = "time";
    public const string Page = "page";
    public const string Language = "language";

    /// <summary>Every placeholder name, in the order the admin offers them.</summary>
    public static readonly IReadOnlyList<string> Placeholders = [Name, Email, Phone, Message, Time, Page, Language];

    private const string HtmlLineBreak = "<br>";
    private const string SubjectLineBreak = " ";
    private const int MatchTimeoutMilliseconds = 1000;

    public static ContactEmailContent Render(ContactEmailContent template, ContactRequest request)
    {
        var values = ValuesOf(request);
        var renderedSubject = Replace(template.Subject, name => values[name]);
        var renderedHtml = Replace(template.Html, name => HtmlValue(name, values[name]));
        return new ContactEmailContent(LineBreaks().Replace(renderedSubject, SubjectLineBreak), renderedHtml);
    }

    /// <summary>The placeholders in <paramref name="template"/> that are not known, as written (<c>{{ naam }}</c>), each once.</summary>
    public static IReadOnlyList<string> UnknownPlaceholders(string template) =>
    [
        .. PlaceholderPattern().Matches(template)
            .Where(match => !Placeholders.Contains(NameOf(match)))
            .Select(match => match.Value)
            .Distinct(StringComparer.Ordinal),
    ];

    private static Dictionary<string, string> ValuesOf(ContactRequest request) => new(StringComparer.Ordinal)
    {
        [Name] = request.Name,
        [Email] = request.Email,
        [Phone] = request.Phone ?? string.Empty,
        [Message] = request.Message,
        [Time] = ContactRequestTime.ToLocalText(request.CreatedAt),
        [Page] = request.PagePath,
        [Language] = request.Language,
    };

    private static string HtmlValue(string name, string value)
    {
        var encoded = WebUtility.HtmlEncode(value);
        return name == Message ? encoded.ReplaceLineEndings(HtmlLineBreak) : encoded;
    }

    private static string Replace(string template, Func<string, string> valueOf) =>
        PlaceholderPattern().Replace(template, match =>
        {
            var name = NameOf(match);
            return Placeholders.Contains(name) ? valueOf(name) : match.Value;
        });

    private static string NameOf(Match match) => match.Groups["name"].Value.Trim();

    [GeneratedRegex(@"\{\{(?<name>[^{}]*)\}\}", RegexOptions.None, MatchTimeoutMilliseconds)]
    private static partial Regex PlaceholderPattern();

    [GeneratedRegex(@"\r\n|\r|\n", RegexOptions.None, MatchTimeoutMilliseconds)]
    private static partial Regex LineBreaks();
}
