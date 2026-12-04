using Brickhouse.Domain.Pages;

namespace Brickhouse.Domain.Languages;

/// <summary>
/// How far each language has come: the number of pages, and per language the number of pages whose
/// draft has an entry for it (an address and texts in that language).
/// </summary>
public sealed class LanguageStatisticsService(IPageRepository pages)
{
    public async Task<LanguageStatistics> GetAsync(CancellationToken cancellationToken)
    {
        var all = await pages.GetAllNonTrackingAsync(cancellationToken);
        var translated = all
            .SelectMany(page => page.Draft.Localized.Keys)
            .GroupBy(code => code, StringComparer.Ordinal)
            .ToDictionary(group => group.Key, group => group.Count(), StringComparer.Ordinal);
        return new LanguageStatistics(all.Count, translated);
    }
}
