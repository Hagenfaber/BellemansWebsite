namespace Brickhouse.Infrastructure.Translation;

/// <summary>The <c>Translation:DeepL</c> configuration section. Without an API key machine translation is off.</summary>
public sealed class DeepLOptions
{
    public const string SectionName = "Translation:DeepL";

    /// <summary>The DeepL authentication key; empty means not configured.</summary>
    public string ApiKey { get; set; } = string.Empty;

    /// <summary>The API host: <c>https://api-free.deepl.com</c> for free keys, <c>https://api.deepl.com</c> for Pro.</summary>
    public string BaseUrl { get; set; } = "https://api-free.deepl.com";
}
