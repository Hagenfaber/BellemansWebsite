using AwesomeAssertions;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Tests.Fixtures;

namespace Brickhouse.Domain.Tests.Pages;

public class SiteRoutesTests
{
    [Fact]
    public void LivePaths_AreThePathsOfEveryRoute()
    {
        var home = DomainFixtures.HomePage(DomainFixtures.Document(("nl", ""), ("en", "")));
        var about = DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "over"), ("en", "about")));
        var draft = DomainFixtures.Page(DomainFixtures.Document(("nl", "concept")));

        SiteRoutes.LivePaths([home, about, draft], "nl").Should().BeEquivalentTo(["/", "/en", "/over", "/en/about"]);
    }

    [Theory]
    [InlineData("en", "/en/about")]
    [InlineData("nl", "/over")]
    [InlineData("de", "/over")]
    public void PathOf_IsThePathInTheLanguageElseInTheDefaultLanguage(string language, string path)
    {
        var page = DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "over"), ("en", "about")));

        SiteRoutes.PathOf(page, language, "nl").Should().Be(path);
    }

    [Fact]
    public void PathOf_APageWithoutRoutes_IsTheRoot()
    {
        SiteRoutes.PathOf(DomainFixtures.Page(DomainFixtures.Document(("nl", "over"))), "nl", "nl").Should().Be("/");
    }

    [Fact]
    public void PathOf_APageOnlyLiveInAnotherLanguage_IsTheRoot()
    {
        var page = DomainFixtures.PublishedPage(DomainFixtures.Document(("en", "about")));

        SiteRoutes.PathOf(page, "de", "nl").Should().Be("/");
    }

    [Fact]
    public void Moves_AreTheLanguagesWhoseSlugChanged()
    {
        var publication = new PagePublication(
            2,
            [new RouteKey("nl", "over"), new RouteKey("en", "about"), new RouteKey("de", "ueber")],
            [new RouteKey("nl", "over-ons"), new RouteKey("en", "about-us"), new RouteKey("de", "ueber"), new RouteKey("fr", "a-propos")]);

        SiteRoutes.Moves(publication, "nl").Should().Equal(new PathMove("/over", "/over-ons"), new PathMove("/en/about", "/en/about-us"));
    }

    [Fact]
    public void Moves_ForALanguageNoLongerPublished_AreNone()
    {
        var publication = new PagePublication(2, [new RouteKey("nl", "over"), new RouteKey("en", "about")], [new RouteKey("nl", "over")]);

        SiteRoutes.Moves(publication, "nl").Should().BeEmpty();
    }
}
