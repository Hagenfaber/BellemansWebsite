namespace Brickhouse.Domain.Documents;

/// <summary>Length limits of a page's per-language routing and SEO fields.</summary>
public static class PageLimits
{
    public const int NavigationLabelMaxLength = 100;
    public const int MetaTitleMaxLength = 300;
    public const int MetaDescriptionMaxLength = 1000;
    public const int FocusKeyphraseMaxLength = 100;
    public const int ExcerptMaxLength = 300;
}
