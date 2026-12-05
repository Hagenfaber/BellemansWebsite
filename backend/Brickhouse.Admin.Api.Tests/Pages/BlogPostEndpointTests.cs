using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Brickhouse.Admin.Api.Tests.Infrastructure;
using Brickhouse.Testing;

namespace Brickhouse.Admin.Api.Tests.Pages;

/// <summary>Posts: created under a blog page, listed after the pages, moved with the blog page's slug.</summary>
public class BlogPostEndpointTests(AdminApiFixture fixture) : IClassFixture<AdminApiFixture>
{
    private HttpClient Admin => fixture.CreateClient(TestUser.Admin);

    [Fact]
    public async Task A_post_is_created_under_its_blog_page_published_listed_and_moved_with_it()
    {
        var blog = await PageApi.CreateAsync(Admin, "Blog", "blog");
        var blogId = PageApi.IdOf(blog);
        await PageApi.PublishAsync(Admin, blogId);

        var created = await Admin.PostAsJsonAsync("/api/pages", new { title = "Eerste artikel", kind = "post", parentId = blogId, date = "2025-01-15" });

        created.StatusCode.Should().Be(HttpStatusCode.Created);
        var post = await created.ReadJsonAsync();
        post.GetProperty("kind").GetString().Should().Be("post");
        post.GetProperty("parentId").GetGuid().Should().Be(blogId);
        post.GetProperty("draft").GetProperty("post").GetProperty("date").GetString().Should().Be("2025-01-15");
        await PageApi.PublishAsync(Admin, PageApi.IdOf(post));

        var pages = await (await Admin.GetAsync("/api/pages")).ReadJsonAsync();
        var listed = pages.Single("id", PageApi.IdOf(post).ToString());
        listed.GetProperty("kind").GetString().Should().Be("post");
        listed.GetProperty("parentId").GetGuid().Should().Be(blogId);
        listed.GetProperty("post").GetProperty("date").GetString().Should().Be("2025-01-15");
        pages.EnumerateArray().Last().GetProperty("id").GetGuid().Should().Be(PageApi.IdOf(post));
        pages.Single("id", blogId.ToString()).GetProperty("kind").GetString().Should().Be("page");

        var renamed = await PageApi.SaveDraftAsync(Admin, await PageApi.GetAsync(Admin, blogId), draft =>
            draft["localized"]!["nl"]!["slug"] = "artikels");
        renamed.EnsureSuccessStatusCode();
        await PageApi.PublishAsync(Admin, blogId);

        var redirects = await (await Admin.GetAsync("/api/redirects")).ReadJsonAsync();
        redirects.Single("fromPath", "/blog/eerste-artikel").GetProperty("toPath").GetString().Should().Be("/artikels/eerste-artikel");
    }

    [Fact]
    public async Task A_blog_page_with_posts_cannot_be_deleted()
    {
        var blog = await PageApi.CreateAsync(Admin, "Nieuws", "nieuws");
        var blogId = PageApi.IdOf(blog);
        (await Admin.PostAsJsonAsync("/api/pages", new { title = "Bericht", kind = "post", parentId = blogId })).EnsureSuccessStatusCode();

        var response = await Admin.DeleteAsync($"/api/pages/{blogId}");

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await response.ReadJsonAsync()).ValidationKeys().Should().Equal("Page.HasPosts");
    }

    [Fact]
    public async Task A_post_needs_a_blog_page_and_a_page_has_none()
    {
        var underHome = await Admin.PostAsJsonAsync("/api/pages", new { title = "Los", kind = "post", parentId = TestSite.HomeId });
        var pageWithParent = await Admin.PostAsJsonAsync("/api/pages", new { title = "Kind", parentId = TestSite.AboutId });

        underHome.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await underHome.ReadJsonAsync()).ValidationKeys().Should().Equal("Page.BlogPageInvalid");
        pageWithParent.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await pageWithParent.ReadJsonAsync()).ValidationKeys().Should().Equal("Page.ParentNotAllowed");
    }

    [Fact]
    public async Task A_post_without_a_date_is_dated_today()
    {
        var response = await Admin.PostAsJsonAsync("/api/pages", new { title = "Vandaag", kind = "post", parentId = TestSite.AboutId });

        var post = await response.ReadJsonAsync();
        var date = post.GetProperty("draft").GetProperty("post").GetProperty("date").GetString();
        DateOnly.Parse(date!, System.Globalization.CultureInfo.InvariantCulture)
            .Should().BeOnOrAfter(DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-1)));
        post.GetProperty("draft").GetProperty("post").GetProperty("coverImage").ValueKind.Should().Be(JsonValueKind.Null);
    }
}
