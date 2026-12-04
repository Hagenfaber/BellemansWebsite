using System.Net;
using System.Text;
using System.Text.RegularExpressions;

namespace Brickhouse.Infrastructure.Translation;

/// <summary>
/// Keeps DeepL away from Markdown syntax. The text is sent as XML: escaped, with code, link targets,
/// URLs, inline HTML, reference definitions and line-start block markers (headings, quotes, list
/// bullets) wrapped in an ignore tag DeepL copies verbatim. Emphasis markers stay plain text, which
/// DeepL keeps with <c>preserve_formatting</c>; link texts and alt texts are translated.
/// </summary>
internal static partial class DeepLMarkdown
{
    public const string IgnoreTag = "x";

    private const string OpenTag = "<" + IgnoreTag + ">";
    private const string CloseTag = "</" + IgnoreTag + ">";

    private const string FencedCode = """^[ \t]*(?<fence>`{3,}|~{3,})[\s\S]*?^[ \t]*\k<fence>[ \t]*$""";
    private const string InlineCode = """`[^`\n]+`""";
    private const string LinkTarget = """\]\([^)\s]*(?:[ \t]+"[^"\n]*")?\)""";
    private const string AngleBrackets = """<[^\s<>][^<>\n]*>""";
    private const string BareUrl = """https?://[^\s<>()\[\]]+""";
    private const string ReferenceDefinition = """^[ \t]*\[[^\]\n]+\]:[ \t]*\S.*$""";
    private const string BlockMarker = """^[ \t]*(?:#{1,6}|>|[-*+]|\d+[.)])[ \t]+""";

    private const string ProtectedSyntaxPattern =
        FencedCode + "|" + InlineCode + "|" + LinkTarget + "|" + AngleBrackets + "|" + BareUrl + "|"
        + ReferenceDefinition + "|" + BlockMarker;

    /// <summary>The XML DeepL translates with <c>tag_handling=xml</c> and <see cref="IgnoreTag"/> ignored.</summary>
    public static string Protect(string markdown)
    {
        var builder = new StringBuilder(markdown.Length);
        var position = 0;
        foreach (Match match in ProtectedSyntax().Matches(markdown))
        {
            builder.Append(Escape(markdown[position..match.Index]))
                .Append(OpenTag).Append(Escape(match.Value)).Append(CloseTag);
            position = match.Index + match.Length;
        }

        return builder.Append(Escape(markdown[position..])).ToString();
    }

    /// <summary>The Markdown again: ignore tags dropped, XML entities decoded.</summary>
    public static string Restore(string translatedXml) =>
        WebUtility.HtmlDecode(translatedXml.Replace(OpenTag, string.Empty).Replace(CloseTag, string.Empty));

    private static string Escape(string text) =>
        text.Replace("&", "&amp;").Replace("<", "&lt;").Replace(">", "&gt;");

    [GeneratedRegex(ProtectedSyntaxPattern, RegexOptions.Multiline)]
    private static partial Regex ProtectedSyntax();
}
