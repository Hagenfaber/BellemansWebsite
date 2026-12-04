using AwesomeAssertions;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Pages;

namespace Brickhouse.Domain.Tests.Pages;

public class PageLabelsTests
{
    [Theory]
    [InlineData(" Over ons ", "Meta", "over", "Over ons")]
    [InlineData(null, "Meta titel", "over", "Meta titel")]
    [InlineData("  ", " ", "over", "over")]
    public void For_IsTheNavigationLabelElseTheMetaTitleElseTheSlug(string? label, string? metaTitle, string slug, string expected)
    {
        var document = Document(("nl", new PageLocalization { Slug = slug, NavigationLabel = label, MetaTitle = metaTitle }));

        PageLabels.For(document, isHome: false, "nl").Should().Be(expected);
    }

    [Fact]
    public void For_PrefersTheDefaultLanguage()
    {
        var document = Document(("en", new PageLocalization { NavigationLabel = "About" }), ("nl", new PageLocalization { NavigationLabel = "Over" }));

        PageLabels.For(document, isHome: false, "nl").Should().Be("Over");
    }

    [Fact]
    public void For_WithoutTheDefaultLanguage_UsesAnotherLanguage()
    {
        var document = Document(("en", new PageLocalization { NavigationLabel = "About" }));

        PageLabels.For(document, isHome: false, "nl").Should().Be("About");
    }

    [Theory]
    [InlineData(true, PageLabels.Home)]
    [InlineData(false, PageLabels.Untitled)]
    public void For_WithoutAnyText_IsHomeOrUntitled(bool isHome, string expected)
    {
        PageLabels.For(Document(("nl", new PageLocalization())), isHome, "nl").Should().Be(expected);
        PageLabels.For(new PageDocument(), isHome, "nl").Should().Be(expected);
    }

    private static PageDocument Document(params (string Language, PageLocalization Localization)[] localizations) =>
        new() { Localized = localizations.ToDictionary(entry => entry.Language, entry => entry.Localization) };
}
