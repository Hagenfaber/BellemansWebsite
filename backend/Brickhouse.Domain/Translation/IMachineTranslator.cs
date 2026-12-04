namespace Brickhouse.Domain.Translation;

/// <summary>Machine translation (DeepL). Absent unless an API key is configured.</summary>
public interface IMachineTranslator
{
    bool IsConfigured { get; }

    /// <summary>Translates every text, keeping their order. Markdown keeps its syntax.</summary>
    Task<IReadOnlyList<string>> TranslateAsync(MachineTranslationRequest request, CancellationToken cancellationToken);
}

/// <param name="SourceLanguage">A site language code, such as <c>nl</c>.</param>
/// <param name="TargetLanguage">A site language code, such as <c>en</c>.</param>
/// <param name="Format">Plain text or Markdown.</param>
/// <param name="Texts">The texts, at most <see cref="MaxTexts"/>.</param>
public sealed record MachineTranslationRequest(
    string SourceLanguage, string TargetLanguage, TextFormat Format, IReadOnlyList<string> Texts)
{
    public const int MaxTexts = 50;
}

public enum TextFormat
{
    Text,
    Markdown,
}
