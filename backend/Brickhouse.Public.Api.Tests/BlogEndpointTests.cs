using System.Net;
using System.Text.Json;
using AwesomeAssertions;
using Brickhouse.Public.Api.Tests.Infrastructure;
using Brickhouse.Testing;

namespace Brickhouse.Public.Api.Tests;

/// <summary>A blog seeded with two posts and the old wiki's redirects: post pages, post lists, sitemap and feed.</summary>
public class BlogEndpointTests(BlogPublicApiFixture fixture) : IClassFixture<BlogPublicApiFixture>
{
    [Fact]
    public async Task A_post_path_resolves_to_the_post_with_its_date_and_blog_page()
    {
        var page = (await fixture.GetJsonAsync("/api/routes/resolve?path=/en/news/first")).GetProperty("page");

        page.GetProperty("id").GetGuid().Should().Be(TestSite.FirstPostId);
        page.GetProperty("kind").GetString().Should().Be("post");
        page.GetProperty("path").GetString().Should().Be("/en/news/first");
        page.GetProperty("dateModified").GetDateTime().Should().BeAfter(DateTime.UnixEpoch);
        var post = page.GetProperty("post");
        post.GetProperty("date").GetString().Should().Be("2025-01-15");
        post.GetProperty("coverImage").ValueKind.Should().Be(JsonValueKind.Null);
        post.GetProperty("blog").GetProperty("title").GetString().Should().Be("News");
        post.GetProperty("blog").GetProperty("path").GetString().Should().Be("/en/news");
        ValuesOf(page.GetProperty("alternates"), "href").Should().Equal("/blog/eerste", "/en/news/first");
    }

    [Fact]
    public async Task A_page_is_of_kind_page_without_post()
    {
        var page = (await fixture.GetJsonAsync("/api/routes/resolve?path=/blog")).GetProperty("page");

        page.GetProperty("kind").GetString().Should().Be("page");
        page.GetProperty("post").ValueKind.Should().Be(JsonValueKind.Null);
    }

    [Theory]
    [InlineData("/wiki", "/blog/eerste")]
    [InlineData("/en/wiki", "/en/news/first")]
    public async Task The_seeded_redirects_send_the_old_wiki_to_the_post(string path, string location)
    {
        var redirect = await fixture.GetJsonAsync($"/api/routes/resolve?path={path}");

        redirect.GetProperty("kind").GetString().Should().Be("redirect");
        redirect.GetProperty("location").GetString().Should().Be(location);
        redirect.GetProperty("statusCode").GetInt32().Should().Be(301);
    }

    [Theory]
    [InlineData("/en/news/tweede")]
    [InlineData("/news/first")]
    [InlineData("/eerste")]
    public async Task A_post_outside_its_live_path_is_a_404(string path)
    {
        var response = await fixture.CreateClient().GetAsync($"/api/routes/resolve?path={path}");

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task The_blog_pages_post_list_carries_its_posts_newest_first()
    {
        var page = (await fixture.GetJsonAsync("/api/routes/resolve?path=/blog")).GetProperty("page");

        var posts = page.GetProperty("sections")[0].GetProperty("values").GetProperty("posts");
        ValuesOf(posts, "path").Should().Equal("/blog/tweede", "/blog/eerste");
        var first = posts[1];
        first.GetProperty("id").GetGuid().Should().Be(TestSite.FirstPostId);
        first.GetProperty("title").GetString().Should().Be("Eerste artikel");
        first.GetProperty("date").GetString().Should().Be("2025-01-15");
        first.GetProperty("excerpt").GetString().Should().Be("Over het eerste.");
    }

    [Fact]
    public async Task A_post_list_elsewhere_lists_the_sites_posts_up_to_its_limit()
    {
        var page = (await fixture.GetJsonAsync("/api/routes/resolve?path=/")).GetProperty("page");

        ValuesOf(page.GetProperty("sections")[0].GetProperty("values").GetProperty("posts"), "path").Should().Equal("/blog/tweede");
    }

    [Fact]
    public async Task The_navigation_has_the_blog_page_and_no_posts()
    {
        var site = await fixture.GetJsonAsync("/api/site/nl");

        ValuesOf(site.GetProperty("navigation"), "href").Should().Equal("/", "/blog");
    }

    [Fact]
    public async Task The_sitemap_lists_the_posts_after_the_pages()
    {
        var sitemap = await fixture.GetJsonAsync("/api/sitemap");

        var pages = sitemap.GetProperty("pages").EnumerateArray().ToList();
        pages.Select(page => page.GetProperty("pageId").GetGuid()).Should().EndWith([TestSite.SecondPostId, TestSite.FirstPostId]);
        ValuesOf(pages[^1].GetProperty("urls"), "path").Should().Equal("/blog/eerste", "/en/news/first");
    }

    [Fact]
    public async Task The_feed_lists_the_live_posts_of_the_language()
    {
        var feed = await fixture.GetJsonAsync("/api/site/en/feed");

        feed.GetProperty("language").GetString().Should().Be("en");
        feed.GetProperty("title").GetString().Should().Be("Test site");
        feed.GetProperty("path").GetString().Should().Be("/en");
        var post = feed.GetProperty("posts").EnumerateArray().Should().ContainSingle().Which;
        post.GetProperty("path").GetString().Should().Be("/en/news/first");
        post.GetProperty("excerpt").GetString().Should().Be("About the first.");
    }

    [Theory]
    [InlineData("fr")]
    [InlineData("xx")]
    public async Task The_feed_of_an_unpublished_or_unknown_language_is_a_404(string language)
    {
        var response = await fixture.CreateClient().GetAsync($"/api/site/{language}/feed");

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task A_post_previews_like_a_page()
    {
        using var request = new HttpRequestMessage(HttpMethod.Get, "/api/preview/routes/resolve?path=/blog/tweede");
        request.Headers.Add("X-Preview-Token", fixture.IssuePreviewToken());

        var response = await fixture.CreateClient().SendAsync(request);

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        using var body = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        body.RootElement.GetProperty("page").GetProperty("post").GetProperty("date").GetString().Should().Be("2025-03-01");
    }

    private static List<string?> ValuesOf(JsonElement items, string property) =>
        [.. items.EnumerateArray().Select(item => item.GetProperty(property).GetString())];
}
