using Brickhouse.Domain.Translation;

namespace Brickhouse.Infrastructure.Translation;

/// <summary>The body of <c>POST /v2/translate</c>, serialised in snake_case; null fields are left out.</summary>
internal sealed record DeepLTranslateBody(
    IReadOnlyList<string> Text,
    string SourceLang,
    string TargetLang,
    bool PreserveFormatting,
    string? TagHandling = null,
    IReadOnlyList<string>? IgnoreTags = null,
    string? SplitSentences = null)
{
    private const string XmlTagHandling = "xml";

    /// <summary>Split on punctuation and newlines, as for plain text; XML mode would ignore newlines.</summary>
    private const string SplitOnPunctuationAndNewlines = "1";

    public static DeepLTranslateBody For(MachineTranslationRequest request)
    {
        var source = DeepLLanguages.Source(request.SourceLanguage);
        var target = DeepLLanguages.Target(request.TargetLanguage);
        if (request.Format != TextFormat.Markdown)
        {
            return new DeepLTranslateBody(request.Texts, source, target, PreserveFormatting: true);
        }

        return new DeepLTranslateBody(
            request.Texts.Select(DeepLMarkdown.Protect).ToList(), source, target, PreserveFormatting: true,
            XmlTagHandling, [DeepLMarkdown.IgnoreTag], SplitOnPunctuationAndNewlines);
    }
}

internal sealed record DeepLTranslateResponse(IReadOnlyList<DeepLTranslation>? Translations);

internal sealed record DeepLTranslation(string Text);
