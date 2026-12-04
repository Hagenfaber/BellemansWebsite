namespace Brickhouse.Domain.Languages;

/// <summary>The number of pages, and per language code the number of pages translated into it.</summary>
public sealed record LanguageStatistics(int TotalCount, IReadOnlyDictionary<string, int> TranslatedByLanguage)
{
    public int TranslatedCount(string languageCode) => TranslatedByLanguage.GetValueOrDefault(languageCode);
}
