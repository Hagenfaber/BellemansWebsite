using System.Net;
using System.Text.Json;
using AwesomeAssertions;
using Brickhouse.Public.Api.Tests.Infrastructure;
using Brickhouse.Testing;

namespace Brickhouse.Public.Api.Tests;

/// <summary>Resolving paths to pages (values resolved per language with fallback) and redirects.</summary>
public class RouteResolutionTests(PublicApiFixture fixture) : IClassFixture<PublicApiFixture>
{
    [Fact]
    public async Task The_home_page_resolves_with_its_visible_sections_and_resolved_values()
    {
        var resolution = await ResolveAsync("/");

        resolution.GetProperty("kind").GetString().Should().Be("page");
        resolution.GetProperty("language").GetString().Should().Be("nl");
        var page = resolution.GetProperty("page");
        page.GetProperty("isHome").GetBoolean().Should().BeTrue();
        page.GetProperty("path").GetString().Should().Be("/");
        var sections = page.GetProperty("sections").EnumerateArray().ToList();
        sections.Select(section => section.GetProperty("type").GetString()).Should().Equal("hero", "cardGrid", "videoBanner");

        var hero = sections[0].GetProperty("values");
        hero.GetProperty("background").GetString().Should().Be("dark");
        hero.GetProperty("title").GetString().Should().Be("Welkom");
        var image = hero.GetProperty("image");
        image.GetProperty("url").GetString().Should().EndWith($"/images/{TestSite.HeroImageId}/960.webp");
        image.GetProperty("srcset").GetString().Should().Contain("/320.webp 320w").And.Contain("/960.webp 960w");
        image.GetProperty("width").GetInt32().Should().Be(1000);
        image.GetProperty("alt").GetString().Should().Be("Een blauwe lucht");
        image.GetProperty("focalY").GetDouble().Should().Be(0.3);
        var link = hero.GetProperty("callToAction");
        link.GetProperty("href").GetString().Should().Be("/over");
        link.GetProperty("external").GetBoolean().Should().BeFalse();

        var cards = sections[1].GetProperty("values");
        cards.GetProperty("columns").GetDouble().Should().Be(2);
        cards.GetProperty("accent").GetString().Should().Be("#112233");
        cards.GetProperty("items")[0].GetProperty("values").GetProperty("highlighted").GetBoolean().Should().BeTrue();
        cards.GetProperty("items")[1].GetProperty("values").GetProperty("icon").GetString().Should().Be("zap");
        sections[2].GetProperty("values").GetProperty("video").GetProperty("contentType").GetString().Should().Be("video/mp4");
    }

    [Fact]
    public async Task Another_language_resolves_by_prefix_and_falls_back_per_value()
    {
        var page = (await ResolveAsync("/en")).GetProperty("page");

        page.GetProperty("language").GetString().Should().Be("en");
        page.GetProperty("path").GetString().Should().Be("/en");
        var hero = page.GetProperty("sections")[0].GetProperty("values");
        hero.GetProperty("title").GetString().Should().Be("Welcome");
        hero.GetProperty("subtitle").GetString().Should().Be("Alleen in het Nederlands");
        hero.GetProperty("image").GetProperty("alt").GetString().Should().Be("A blue sky");
        hero.GetProperty("callToAction").GetProperty("href").GetString().Should().Be("/en/about");
        page.GetProperty("sections")[1].GetProperty("values").GetProperty("items")[1].GetProperty("values").GetProperty("title").GetString().Should().Be("Twee");
    }

    [Fact]
    public async Task Seo_falls_back_to_the_default_language_and_alternates_list_published_languages()
    {
        var page = (await ResolveAsync("/en/about")).GetProperty("page");

        var seo = page.GetProperty("seo");
        seo.GetProperty("title").GetString().Should().Be("Over ons");
        seo.GetProperty("noIndex").GetBoolean().Should().BeTrue();
        seo.GetProperty("ogImage").GetProperty("alt").GetString().Should().Be("Lucht");
        page.GetProperty("alternates").EnumerateArray().Select(alternate => alternate.GetProperty("href").GetString())
            .Should().Equal("/over", "/en/about");
        page.GetProperty("sections")[0].GetProperty("values").GetProperty("body").GetString().Should().Be("# Wij\n\nZijn er.");
    }

    [Theory]
    [InlineData("/nl/over", "/over")]
    [InlineData("/nl", "/")]
    public async Task A_default_language_prefix_redirects_permanently(string path, string location)
    {
        var resolution = await ResolveAsync(path);

        resolution.GetProperty("kind").GetString().Should().Be("redirect");
        resolution.GetProperty("location").GetString().Should().Be(location);
        resolution.GetProperty("statusCode").GetInt32().Should().Be(301);
    }

    [Theory]
    [InlineData("/geheim")]
    [InlineData("/over/extra")]
    [InlineData("/fr/over")]
    [InlineData("/bestaat-niet")]
    public async Task Unpublished_unknown_and_nested_paths_are_404(string path)
    {
        var response = await fixture.CreateClient().GetAsync($"/api/routes/resolve?path={Uri.EscapeDataString(path)}");

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task The_redirect_table_applies_and_counts_hits()
    {
        await DatabaseRunner.ExecuteAsync(fixture.ConnectionString,
            "INSERT INTO redirects (id, from_path, to_path, status_code, is_automatic, created_at, created_by, hit_count) "
            + "VALUES (gen_random_uuid(), '/oud', '/over', 302, false, now(), 'test', 0)");

        var resolution = await ResolveAsync("/OUD/?utm=x");

        resolution.GetProperty("kind").GetString().Should().Be("redirect");
        resolution.GetProperty("location").GetString().Should().Be("/over");
        resolution.GetProperty("statusCode").GetInt32().Should().Be(302);
        (await DatabaseRunner.ScalarAsync<long>(fixture.ConnectionString, "SELECT hit_count FROM redirects WHERE from_path = '/oud'"))
            .Should().Be(1);
    }

    private async Task<JsonElement> ResolveAsync(string path) =>
        await fixture.GetJsonAsync($"/api/routes/resolve?path={Uri.EscapeDataString(path)}");
}
