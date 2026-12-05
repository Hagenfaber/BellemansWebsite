using AwesomeAssertions;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Languages;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Site;
using Brickhouse.Domain.Tests.Fixtures;

namespace Brickhouse.Domain.Tests.Site;

public class SiteSnapshotTests
{
    private static readonly SitePage Page = new(Guid.CreateVersion7(), false, 1, new PageDocument
    {
        Localized = new Dictionary<string, PageLocalization>
        {
            ["nl"] = DomainFixtures.Localization("over"),
            ["en"] = DomainFixtures.Localization("about", published: false),
            ["de"] = DomainFixtures.Localization("ueber"),
        },
    }, DomainFixtures.Now);

    [Fact]
    public void DefaultLanguage_IsTheDefaultLanguagesCode()
    {
        DomainFixtures.Snapshot().DefaultLanguage.Should().Be("nl");
    }

    [Fact]
    public void DefaultLanguage_WithoutLanguages_IsEmpty()
    {
        Snapshot(SiteMode.Published, []).DefaultLanguage.Should().BeEmpty();
    }

    [Fact]
    public void VisibleLanguages_ArePublishedOnesWithTheDefaultFirstThenByName()
    {
        var languages = DomainFixtures.SiteLanguages().Append(DomainFixtures.Language("fr", "Francais", isPublished: true)).ToList();

        Snapshot(SiteMode.Published, languages).VisibleLanguages.Select(language => language.Code).Should().Equal("nl", "en", "fr");
    }

    [Fact]
    public void VisibleLanguages_InPreview_AreAllLanguages()
    {
        DomainFixtures.Snapshot(SiteMode.Preview).VisibleLanguages.Select(language => language.Code).Should().Equal("nl", "de", "en");
    }

    [Theory]
    [InlineData(SiteMode.Published, "nl", true)]
    [InlineData(SiteMode.Published, "en", false)]
    [InlineData(SiteMode.Published, "de", false)]
    [InlineData(SiteMode.Preview, "en", true)]
    [InlineData(SiteMode.Preview, "de", true)]
    [InlineData(SiteMode.Preview, "fr", false)]
    public void IsPageVisibleIn_NeedsAPublishedLocalizationInAVisibleLanguageOrAnyEntryInPreview(SiteMode mode, string language, bool visible)
    {
        DomainFixtures.Snapshot(mode, [Page]).IsPageVisibleIn(Page, language).Should().Be(visible);
    }

    [Theory]
    [InlineData(SiteMode.Published, "nl", "/over")]
    [InlineData(SiteMode.Published, "en", "/over")]
    [InlineData(SiteMode.Preview, "en", "/en/about")]
    [InlineData(SiteMode.Preview, "de", "/de/ueber")]
    public void PathOf_IsThePathInTheLanguageElseInTheDefaultLanguage(SiteMode mode, string language, string path)
    {
        DomainFixtures.Snapshot(mode, [Page]).PathOf(Page, language).Should().Be(path);
    }

    [Fact]
    public void PathOf_APageVisibleNowhere_IsNull()
    {
        var englishDraft = new SitePage(Guid.CreateVersion7(), false, 0, new PageDocument
        {
            Localized = new Dictionary<string, PageLocalization> { ["en"] = DomainFixtures.Localization("draft", published: false) },
        }, DomainFixtures.Now);

        DomainFixtures.Snapshot(pages: [englishDraft]).PathOf(englishDraft, "en").Should().BeNull();
    }

    [Fact]
    public void FindPage_FindsByIdOrNull()
    {
        var snapshot = DomainFixtures.Snapshot(pages: [Page]);

        snapshot.FindPage(Page.Id).Should().BeSameAs(Page);
        snapshot.FindPage(Guid.CreateVersion7()).Should().BeNull();
    }

    private static SiteSnapshot Snapshot(SiteMode mode, IReadOnlyList<Language> languages) => new()
    {
        Mode = mode,
        Languages = languages,
        Pages = [],
        Globals = new GlobalsDocument(),
        Media = new Dictionary<Guid, MediaAsset>(),
    };
}
