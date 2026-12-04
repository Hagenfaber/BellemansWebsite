using AwesomeAssertions;
using Brickhouse.Domain.Languages;
using Brickhouse.Domain.Tests.Fixtures;

namespace Brickhouse.Domain.Tests.Languages;

public class LanguageStatisticsServiceTests
{
    [Fact]
    public async Task GetAsync_CountsThePagesAndPerLanguageThePagesWithAnEntryForIt()
    {
        var pages = new InMemoryPageRepository();
        pages.Save(DomainFixtures.HomePage(DomainFixtures.Document(("nl", ""), ("en", ""))));
        pages.Save(DomainFixtures.Page(DomainFixtures.Document(("nl", "over"), ("en", "about"))));
        pages.Save(DomainFixtures.Page(DomainFixtures.Document(("nl", "contact"))));

        var statistics = await new LanguageStatisticsService(pages).GetAsync(CancellationToken.None);

        statistics.TotalCount.Should().Be(3);
        statistics.TranslatedByLanguage.Should().BeEquivalentTo(new Dictionary<string, int> { ["nl"] = 3, ["en"] = 2 });
        statistics.TranslatedCount("en").Should().Be(2);
        statistics.TranslatedCount("de").Should().Be(0);
    }

    [Fact]
    public async Task GetAsync_WithoutPages_IsZero()
    {
        var statistics = await new LanguageStatisticsService(new InMemoryPageRepository()).GetAsync(CancellationToken.None);

        statistics.TotalCount.Should().Be(0);
        statistics.TranslatedByLanguage.Should().BeEmpty();
    }
}
