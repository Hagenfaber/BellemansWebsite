using System.Globalization;
using System.Net;
using System.Text.Json;
using AwesomeAssertions;
using Brickhouse.Public.Api.Tests.Infrastructure;
using Brickhouse.Testing;

namespace Brickhouse.Public.Api.Tests;

/// <summary>The published site chrome, languages and sitemap. Read-only, so every test shares one database.</summary>
public class SiteEndpointTests(PublicApiFixture fixture) : IClassFixture<PublicApiFixture>
{
    [Fact]
    public async Task Languages_lists_the_published_ones_default_first()
    {
        var languages = await fixture.GetJsonAsync("/api/languages");

        languages.EnumerateArray().Select(language => (language.GetProperty("code").GetString(), language.GetProperty("isDefault").GetBoolean()))
            .Should().Equal(("nl", true), ("en", false));
    }

    [Fact]
    public async Task Site_in_the_default_language_has_globals_and_navigation()
    {
        var site = await fixture.GetJsonAsync("/api/site/nl");

        site.GetProperty("language").GetString().Should().Be("nl");
        site.GetProperty("defaultLanguage").GetString().Should().Be("nl");
        site.GetProperty("languages").GetArrayLength().Should().Be(2);
        var globals = site.GetProperty("globals");
        globals.GetProperty("siteName").GetString().Should().Be("Testsite");
        globals.GetProperty("primaryColor").GetString().Should().Be("#336699");
        globals.GetProperty("radius").GetDouble().Should().Be(8);
        globals.GetProperty("contactEmail").GetString().Should().Be("info@example.com");
        var logo = globals.GetProperty("logo");
        logo.GetProperty("url").GetString().Should().Be($"{DatabaseRunner.MediaPublicBaseUrl}/images/{TestSite.LogoId}/original.png");
        logo.GetProperty("srcset").GetString().Should().BeEmpty();
        logo.GetProperty("width").GetInt32().Should().Be(100);
        logo.GetProperty("height").GetInt32().Should().Be(75);
        logo.GetProperty("alt").GetString().Should().Be("Testsite logo");
        Navigation(site).Should().Equal(("Start", "/"), ("Over", "/over"));
    }

    [Fact]
    public async Task Site_in_another_language_falls_back_to_the_default_language()
    {
        var site = await fixture.GetJsonAsync("/api/site/en");

        var globals = site.GetProperty("globals");
        globals.GetProperty("siteName").GetString().Should().Be("Test site");
        globals.GetProperty("footerText").GetString().Should().Be("Voettekst");
        globals.GetProperty("logo").GetProperty("alt").GetString().Should().Be("Testsite logo");
        Navigation(site).Should().Equal(("Home", "/en"), ("About", "/en/about"));
    }

    [Theory]
    [InlineData("fr")]
    [InlineData("xx")]
    public async Task An_unpublished_or_unknown_language_is_a_404(string language)
    {
        var response = await fixture.CreateClient().GetAsync($"/api/site/{language}");

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        response.Content.Headers.ContentType!.MediaType.Should().Be("application/problem+json");
    }

    [Fact]
    public async Task Sitemap_lists_indexable_paths_of_published_pages()
    {
        var sitemap = await fixture.GetJsonAsync("/api/sitemap");

        var pages = sitemap.GetProperty("pages").EnumerateArray().ToList();
        pages.Select(page => page.GetProperty("pageId").GetGuid()).Should().Equal(TestSite.HomeId, TestSite.AboutId);
        Urls(pages[0]).Should().Equal(("nl", "/"), ("en", "/en"));
        Urls(pages[1]).Should().Equal(("nl", "/over"));
        pages[1].GetProperty("noIndex").GetBoolean().Should().BeFalse();
    }

    [Fact]
    public async Task Sitemap_gives_every_page_its_publication_time_in_utc()
    {
        var sitemap = await fixture.GetJsonAsync("/api/sitemap");

        foreach (var page in sitemap.GetProperty("pages").EnumerateArray())
        {
            var lastModified = page.GetProperty("lastModified").GetString();
            lastModified.Should().EndWith("Z");
            DateTime.Parse(lastModified!, CultureInfo.InvariantCulture, DateTimeStyles.AdjustToUniversal)
                .Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromHours(1));
        }
    }

    [Fact]
    public async Task Health_reports_postgres_and_openapi_describes_the_routes()
    {
        var health = await fixture.GetJsonAsync("/health");
        var document = await fixture.GetJsonAsync("/openapi/v1.json");

        health.GetProperty("status").GetString().Should().Be("Healthy");
        var paths = document.GetProperty("paths");
        foreach (var path in new[] { "/api/languages", "/api/site/{languageCode}", "/api/routes/resolve", "/api/sitemap", "/api/preview/site/{languageCode}", "/api/preview/routes/resolve" })
        {
            paths.TryGetProperty(path, out _).Should().BeTrue(path);
        }

        var schemas = document.GetProperty("components").GetProperty("schemas");
        schemas.GetProperty("RouteResolution").TryGetProperty("discriminator", out _).Should().BeTrue();
        RequiredOf(schemas.GetProperty("SitemapPage")).Should().Contain("lastModified");
    }

    private static List<(string?, string?)> Navigation(JsonElement site) =>
        [.. site.GetProperty("navigation").EnumerateArray().Select(item => (item.GetProperty("label").GetString(), item.GetProperty("href").GetString()))];

    private static List<string?> RequiredOf(JsonElement schema) =>
        [.. schema.GetProperty("required").EnumerateArray().Select(name => name.GetString())];

    private static List<(string?, string?)> Urls(JsonElement page) =>
        [.. page.GetProperty("urls").EnumerateArray().Select(url => (url.GetProperty("language").GetString(), url.GetProperty("path").GetString()))];
}
