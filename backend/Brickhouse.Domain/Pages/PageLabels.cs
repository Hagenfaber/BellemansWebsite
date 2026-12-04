using Brickhouse.Domain.Documents;

namespace Brickhouse.Domain.Pages;

/// <summary>How a page is named to editors: its navigation label, else its meta title, else its slug.</summary>
public static class PageLabels
{
    public const string Home = "Home";
    public const string Untitled = "Untitled page";

    public static string For(PageDocument document, bool isHome, string defaultLanguage)
    {
        var localization = document.LocalizationFor(defaultLanguage) ?? document.Localized.Values.FirstOrDefault();
        var label = FirstNonBlank(localization?.NavigationLabel, localization?.MetaTitle, localization?.Slug);
        return label ?? (isHome ? Home : Untitled);
    }

    private static string? FirstNonBlank(params string?[] candidates) =>
        candidates.FirstOrDefault(candidate => !string.IsNullOrWhiteSpace(candidate))?.Trim();
}
