using System.Net;
using System.Text.Json.Nodes;
using AwesomeAssertions;
using Brickhouse.Admin.Api.Tests.Infrastructure;
using Brickhouse.Testing;

namespace Brickhouse.Admin.Api.Tests.Pages;

/// <summary>Slug changes and page deletions leave permanent redirects, without chains.</summary>
public class PageRedirectTests(AdminApiFixture fixture) : IClassFixture<AdminApiFixture>
{
    private HttpClient Admin => fixture.CreateClient(TestUser.Admin);

    [Fact]
    public async Task Changing_a_published_slug_redirects_the_old_path_and_repoints_older_redirects()
    {
        var page = await PageApi.CreateAsync(Admin, "Verhuisd", "eerste");
        await PageApi.PublishAsync(Admin, PageApi.IdOf(page));
        await RenameAsync(PageApi.IdOf(page), "tweede");

        await RenameAsync(PageApi.IdOf(page), "derde");

        var redirects = await (await Admin.GetAsync("/api/redirects")).ReadJsonAsync();
        var first = redirects.Single("fromPath", "/eerste");
        first.GetProperty("toPath").GetString().Should().Be("/derde");
        first.GetProperty("statusCode").GetInt32().Should().Be(301);
        first.GetProperty("automatic").GetBoolean().Should().BeTrue();
        redirects.Single("fromPath", "/tweede").GetProperty("toPath").GetString().Should().Be("/derde");
    }

    [Fact]
    public async Task Moving_back_to_an_old_slug_removes_its_redirect()
    {
        var page = await PageApi.CreateAsync(Admin, "Heen en weer", "heen");
        await PageApi.PublishAsync(Admin, PageApi.IdOf(page));
        await RenameAsync(PageApi.IdOf(page), "weer");

        await RenameAsync(PageApi.IdOf(page), "heen");

        var redirects = await (await Admin.GetAsync("/api/redirects")).ReadJsonAsync();
        redirects.EnumerateArray().Select(redirect => redirect.GetProperty("fromPath").GetString()).Should().NotContain("/heen");
        redirects.Single("fromPath", "/weer").GetProperty("toPath").GetString().Should().Be("/heen");
    }

    [Fact]
    public async Task Deleting_a_page_with_a_replacement_redirects_its_paths()
    {
        var page = await PageApi.CreateAsync(Admin, "Oud aanbod", "oud-aanbod");
        await PageApi.PublishAsync(Admin, PageApi.IdOf(page));

        var response = await Admin.DeleteAsync($"/api/pages/{PageApi.IdOf(page)}?redirectToPageId={TestSite.AboutId}");

        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
        var redirects = await (await Admin.GetAsync("/api/redirects")).ReadJsonAsync();
        redirects.Single("fromPath", "/oud-aanbod").GetProperty("toPath").GetString().Should().Be("/over");
        (await Admin.GetAsync($"/api/pages/{PageApi.IdOf(page)}")).StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task The_home_page_cannot_be_deleted()
    {
        var response = await Admin.DeleteAsync($"/api/pages/{TestSite.HomeId}");

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await response.ReadJsonAsync()).ValidationKeys().Should().Equal("Page.HomeCannotBeDeleted");
    }

    [Fact]
    public async Task A_redirect_to_the_page_itself_or_an_unknown_page_is_refused()
    {
        var page = await PageApi.CreateAsync(Admin, "Zichzelf", "zichzelf");

        var self = await Admin.DeleteAsync($"/api/pages/{PageApi.IdOf(page)}?redirectToPageId={PageApi.IdOf(page)}");
        var unknown = await Admin.DeleteAsync($"/api/pages/{Guid.CreateVersion7()}");

        self.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await self.ReadJsonAsync()).ValidationKeys().Should().Equal("Page.RedirectTargetInvalid");
        unknown.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    private async Task RenameAsync(Guid id, string slug)
    {
        var page = await PageApi.GetAsync(Admin, id);
        var saved = await PageApi.SaveDraftAsync(Admin, page, draft => draft["localized"]!["nl"]!["slug"] = JsonValue.Create(slug));
        saved.StatusCode.Should().Be(HttpStatusCode.OK, await saved.Content.ReadAsStringAsync());
        await PageApi.PublishAsync(Admin, id);
    }
}
