using AwesomeAssertions;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Redirects;
using Brickhouse.Domain.Site;
using Brickhouse.Domain.Tests.Fixtures;

namespace Brickhouse.Domain.Tests.Site;

public class RouteResolverTests
{
    private readonly InMemorySite _site = InMemorySite.WithLanguages();
    private readonly Page _home;
    private readonly Page _about;
    private readonly Redirect _redirect;

    public RouteResolverTests()
    {
        _home = _site.Add(DomainFixtures.HomePage(DomainFixtures.Document(("nl", ""), ("en", ""))));
        _about = _site.Add(DomainFixtures.PublishedPage(new PageDocument
        {
            Localized = new Dictionary<string, PageLocalization>
            {
                ["nl"] = DomainFixtures.Localization("over"),
                ["en"] = DomainFixtures.Localization("about"),
                ["de"] = DomainFixtures.Localization("ueber", published: false),
            },
        }, sortOrder: 1));
        _site.Add(DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "alleen")), sortOrder: 2));
        _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "concept")), sortOrder: 3));
        _redirect = _site.Add(DomainFixtures.Redirect("/oud", "/over"));
        _site.Time.Advance(TimeSpan.FromMinutes(5));
    }

    [Theory]
    [InlineData("/", "nl", "/")]
    [InlineData("/over", "nl", "/over")]
    [InlineData("/OVER/", "nl", "/over")]
    [InlineData("/over?utm_source=x", "nl", "/over")]
    [InlineData("/en", "en", "/en")]
    [InlineData("/en/about", "en", "/en/about")]
    public async Task ResolveAsync_PathOfAPublishedPage_IsThatPageInItsLanguage(string path, string language, string pagePath)
    {
        var outcome = await ResolveAsync(path);

        var page = outcome.Should().BeOfType<RouteOutcome.ToPage>().Which;
        page.Language.Should().Be(language);
        page.Page.Path.Should().Be(pagePath);
    }

    [Fact]
    public async Task ResolveAsync_ResolvesTheRightPages()
    {
        ((RouteOutcome.ToPage)await ResolveAsync("/")).Page.Id.Should().Be(_home.Id);
        ((RouteOutcome.ToPage)await ResolveAsync("/en/about")).Page.Id.Should().Be(_about.Id);
    }

    [Theory]
    [InlineData("/nl", "/")]
    [InlineData("/nl/over", "/over")]
    [InlineData("/NL/Over/", "/over")]
    [InlineData("/nl/onbekend", "/onbekend")]
    public async Task ResolveAsync_PrefixedWithTheDefaultLanguage_RedirectsPermanentlyToTheUnprefixedPath(string path, string location)
    {
        (await ResolveAsync(path)).Should().Be(new RouteOutcome.ToRedirect(location, Redirect.Permanent));
    }

    [Theory]
    [InlineData("/onbekend")]
    [InlineData("/en/alleen")]
    [InlineData("/en/over")]
    [InlineData("/de/ueber")]
    [InlineData("/concept")]
    [InlineData("/over/team")]
    [InlineData("/en/about/team")]
    [InlineData("/over ons")]
    [InlineData(null)]
    public async Task ResolveAsync_AnythingElse_IsNotFound(string? path)
    {
        (await ResolveAsync(path)).Should().BeOfType<RouteOutcome.NotFound>();
        _site.Redirects.Hits.Should().BeEmpty();
    }

    [Fact]
    public async Task ResolveAsync_PathInTheRedirectTable_RedirectsAndCountsTheHit()
    {
        var outcome = await ResolveAsync("/Oud/");

        outcome.Should().Be(new RouteOutcome.ToRedirect("/over", Redirect.Permanent));
        _site.Redirects.Hits.Should().Equal((_redirect.Id, DomainFixtures.Now.AddMinutes(5)));
    }

    [Theory]
    [InlineData("/concept", "nl")]
    [InlineData("/de/ueber", "de")]
    [InlineData("/over", "nl")]
    public async Task ResolveAsync_InPreview_FindsDraftsInEveryLanguage(string path, string language)
    {
        var outcome = await ResolveAsync(path, SiteMode.Preview);

        outcome.Should().BeOfType<RouteOutcome.ToPage>().Which.Language.Should().Be(language);
    }

    [Fact]
    public async Task ResolveAsync_InPreview_IgnoresTheRedirectTable()
    {
        (await ResolveAsync("/oud", SiteMode.Preview)).Should().BeOfType<RouteOutcome.NotFound>();
        _site.Redirects.Hits.Should().BeEmpty();
    }

    [Fact]
    public async Task ResolveAsync_InPreview_StillRedirectsTheDefaultLanguagePrefix()
    {
        (await ResolveAsync("/nl/over", SiteMode.Preview)).Should().Be(new RouteOutcome.ToRedirect("/over", Redirect.Permanent));
    }

    private Task<RouteOutcome> ResolveAsync(string? path, SiteMode mode = SiteMode.Published) =>
        _site.RouteResolver.ResolveAsync(path, mode, CancellationToken.None);
}
