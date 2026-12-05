using AwesomeAssertions;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Site;
using Brickhouse.Domain.Tests.Fixtures;

namespace Brickhouse.Domain.Tests.Site;

public class SiteRendererTests
{
    private static readonly MediaAsset Photo = DomainFixtures.Image();
    private static readonly SiteRenderer Renderer = new InMemorySite().Renderer;

    [Theory]
    [InlineData(SiteMode.Published, "de")]
    [InlineData(SiteMode.Published, "fr")]
    [InlineData(SiteMode.Preview, "fr")]
    public void BuildSite_ForALanguageVisitorsCannotSee_IsNull(SiteMode mode, string language)
    {
        Renderer.BuildSite(DomainFixtures.Snapshot(mode), language).Should().BeNull();
    }

    [Fact]
    public void BuildSite_InPreview_ShowsUnpublishedLanguages()
    {
        Renderer.BuildSite(DomainFixtures.Snapshot(SiteMode.Preview), "de")!.Languages.Should().HaveCount(3);
    }

    [Fact]
    public void BuildSite_HasTheLanguagesAndTheResolvedGlobals()
    {
        var globals = new GlobalsDocument { Values = DomainFixtures.Json("""{ "siteName": { "nl": "Voorbeeld", "en": "Example" } }""") };

        var site = Renderer.BuildSite(DomainFixtures.Snapshot(globals: globals), "en")!;

        site.Language.Should().Be("en");
        site.DefaultLanguage.Should().Be("nl");
        site.Languages.Select(language => language.Code).Should().Equal("nl", "en");
        site.Globals["siteName"]!.GetValue<string>().Should().Be("Example");
        site.Globals["tagline"]!.GetValue<string>().Should().Be("Your tagline");
        site.Globals["logo"].Should().BeNull();
        site.Navigation.Should().BeEmpty();
    }

    [Fact]
    public void BuildSite_NavigatesToPagesShownInNavigationAndVisibleInTheLanguageInSortOrder()
    {
        var about = Page(3, ("nl", new() { Slug = "over", NavigationLabel = "Over" }), ("en", new() { Slug = "about", NavigationLabel = "About" }));
        var team = Page(1, ("nl", new() { Slug = "team", NavigationLabel = "Team NL" }), ("en", new() { Slug = "team-en" }));
        var services = Page(2, ("nl", new() { Slug = "diensten" }), ("en", new() { Slug = "services", MetaTitle = "Services" }));
        var contact = Page(4, ("nl", new() { Slug = "contact" }), ("en", new() { Slug = "contact-en" }));
        var dutchOnly = Page(0, ("nl", new() { Slug = "alleen", NavigationLabel = "Alleen" }));
        var notInNavigation = new SitePage(Guid.CreateVersion7(), false, 5, DomainFixtures.Document(("en", "hidden")), DomainFixtures.Now);
        var snapshot = DomainFixtures.Snapshot(pages: [about, team, services, contact, dutchOnly, notInNavigation]);

        var navigation = Renderer.BuildSite(snapshot, "en")!.Navigation;

        navigation.Should().Equal(
            new NavigationItem(team.Id, "Team NL", "/en/team-en"),
            new NavigationItem(services.Id, "Services", "/en/services"),
            new NavigationItem(about.Id, "About", "/en/about"),
            new NavigationItem(contact.Id, "contact", "/en/contact-en"));
    }

    [Fact]
    public void BuildPage_HasItsPathSeoAlternatesAndVisibleSections()
    {
        var visible = DomainFixtures.Section("text", """{ "body": { "nl": "Tekst", "en": "Text" }, "note": "n" }""");
        var page = Page(
            1,
            ("nl", new() { Slug = "over", MetaTitle = "Over ons", MetaDescription = "Beschrijving", OgImage = new ImageReference(Photo.Id, null) }),
            ("en", new() { Slug = "about", MetaTitle = "About us", NoIndex = true }),
            ("de", new() { Slug = "ueber" }));
        page = page with
        {
            Document = page.Document.WithSections(
                visible, DomainFixtures.Section("text", DomainFixtures.TextValues, hidden: true), DomainFixtures.Section("carousel", "{}")),
        };

        var view = Renderer.BuildPage(DomainFixtures.Snapshot(pages: [page], media: [Photo]), page, "en");

        view.Should().BeEquivalentTo(new { page.Id, IsHome = false, Language = "en", Path = "/en/about" });
        view.Seo.Title.Should().Be("About us");
        view.Seo.Description.Should().Be("Beschrijving");
        view.Seo.NoIndex.Should().BeTrue();
        view.Seo.OgImage!["mediaId"]!.GetValue<Guid>().Should().Be(Photo.Id);
        view.Alternates.Should().Equal(new AlternateView("nl", "/over"), new AlternateView("en", "/en/about"));
        view.Sections.Should().ContainSingle().Which.Should().BeEquivalentTo(new { visible.Id, Type = "text" });
        view.Sections[0].Values.ToJsonString().Should().Be("""{"body":"Text","note":"n"}""");
    }

    [Fact]
    public void BuildPage_WithoutAnySeoText_HasEmptySeo()
    {
        var page = Page(0, ("nl", new() { Slug = "" }));

        var seo = Renderer.BuildPage(DomainFixtures.Snapshot(pages: [page]), page, "nl").Seo;

        seo.Should().Be(new SeoView(string.Empty, string.Empty, false, null));
    }

    [Fact]
    public void BuildSitemap_ListsIndexableUrlsInSortOrder()
    {
        var home = Page(0, ("nl", new() { Slug = "" }), ("en", new() { Slug = "" })) with { IsHome = true };
        var hidden = Page(1, ("nl", new() { Slug = "intern", NoIndex = true }), ("en", new() { Slug = "internal", NoIndex = true }));
        var germanOnly = Page(2, ("de", new() { Slug = "nur-deutsch" }));
        var partly = Page(3, ("nl", new() { Slug = "drie" }), ("en", new() { Slug = "three", NoIndex = true }));

        var sitemap = Renderer.BuildSitemap(DomainFixtures.Snapshot(pages: [partly, germanOnly, hidden, home]));

        sitemap.Should().BeEquivalentTo(
            [
                new SitemapPageView(home.Id, true, false, [new AlternateView("nl", "/"), new AlternateView("en", "/en")], DomainFixtures.Now),
                new SitemapPageView(hidden.Id, false, true, [], DomainFixtures.Now),
                new SitemapPageView(partly.Id, false, false, [new AlternateView("nl", "/drie")], DomainFixtures.Now),
            ],
            options => options.WithStrictOrdering());
    }

    [Fact]
    public void BuildSitemap_CarriesWhenEachPageWasLastPublished()
    {
        var publishedAt = new DateTime(2026, 11, 2, 8, 30, 0, DateTimeKind.Utc);
        var page = Page(0, ("nl", new() { Slug = "over" })) with { LastModified = publishedAt };

        Renderer.BuildSitemap(DomainFixtures.Snapshot(pages: [page])).Single().LastModified.Should().Be(publishedAt);
    }

    [Fact]
    public void BuildSitemap_PageNoIndexInTheDefaultLanguage_IsNoIndex()
    {
        var page = Page(0, ("nl", new() { Slug = "intern", NoIndex = true }), ("en", new() { Slug = "internal" }));

        var entry = Renderer.BuildSitemap(DomainFixtures.Snapshot(pages: [page])).Single();

        entry.NoIndex.Should().BeTrue();
        entry.Urls.Should().Equal(new AlternateView("en", "/en/internal"));
    }

    private static SitePage Page(int sortOrder, params (string Language, PageLocalization Localization)[] localizations) =>
        new(Guid.CreateVersion7(), false, sortOrder, new PageDocument
        {
            ShowInNavigation = true,
            Localized = localizations.ToDictionary(entry => entry.Language, entry => entry.Localization with { Published = true }),
        }, DomainFixtures.Now);
}
