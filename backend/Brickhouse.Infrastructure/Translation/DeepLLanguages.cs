namespace Brickhouse.Infrastructure.Translation;

/// <summary>
/// Maps site language codes (<c>nl</c>, <c>nl-BE</c>) to DeepL's. DeepL takes a bare language as the
/// source but wants a variant for some targets, where this site writes British English and European
/// Portuguese.
/// </summary>
internal static class DeepLLanguages
{
    private static readonly Dictionary<string, string> TargetVariants = new(StringComparer.OrdinalIgnoreCase)
    {
        ["en"] = "EN-GB",
        ["pt"] = "PT-PT",
    };

    public static string Source(string siteLanguage) => BaseLanguage(siteLanguage).ToUpperInvariant();

    public static string Target(string siteLanguage)
    {
        var baseLanguage = BaseLanguage(siteLanguage);
        if (TargetVariants.TryGetValue(baseLanguage, out var variant))
        {
            return variant;
        }

        return baseLanguage.ToUpperInvariant();
    }

    private static string BaseLanguage(string siteLanguage) => siteLanguage.Split('-', '_')[0];
}
