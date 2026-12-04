using System.Net;
using System.Net.Http.Json;
using System.Text.Json.Nodes;
using AwesomeAssertions;
using Brickhouse.Admin.Api.Tests.Infrastructure;
using Brickhouse.Testing;

namespace Brickhouse.Admin.Api.Tests.Pages;

/// <summary>Pages: overview, creating, drafts, publishing and versions. Each test works on pages of its own.</summary>
public class PageEndpointTests(AdminApiFixture fixture) : IClassFixture<AdminApiFixture>
{
    private HttpClient Editor => fixture.CreateClient(TestUser.Editor);

    [Fact]
    public async Task List_shows_the_seeded_pages_in_order_with_their_status()
    {
        var pages = await (await Editor.GetAsync("/api/pages")).ReadJsonAsync();

        var home = pages.Single("id", TestSite.HomeId.ToString());
        home.GetProperty("isHome").GetBoolean().Should().BeTrue();
        home.GetProperty("status").GetString().Should().Be("published");
        home.GetProperty("publishedBy").GetString().Should().Be("seed");
        home.GetProperty("localized").GetProperty("en").GetProperty("published").GetBoolean().Should().BeTrue();
        pages.Single("id", TestSite.AboutId.ToString()).GetProperty("localized").GetProperty("nl").GetProperty("slug").GetString().Should().Be("over");
    }

    [Fact]
    public async Task Get_returns_draft_published_revision_and_issues()
    {
        var page = await PageApi.GetAsync(Editor, TestSite.AboutId);

        page.GetProperty("revision").GetInt32().Should().Be(1);
        page.GetProperty("draft").GetProperty("localized").GetProperty("en").GetProperty("slug").GetString().Should().Be("about");
        page.GetProperty("published").GetProperty("sections").GetArrayLength().Should().Be(1);
        page.GetProperty("issues").GetArrayLength().Should().Be(0);
        page.GetProperty("scheduledPublishAt").ValueKind.Should().Be(System.Text.Json.JsonValueKind.Null);
    }

    [Fact]
    public async Task Get_of_an_unknown_page_is_a_404()
    {
        var response = await Editor.GetAsync($"/api/pages/{Guid.CreateVersion7()}");

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await response.ReadJsonAsync()).ValidationKeys().Should().Equal("Page.NotFound");
    }

    [Fact]
    public async Task Create_makes_an_unpublished_page_with_a_slug_from_the_title()
    {
        var response = await Editor.PostAsJsonAsync("/api/pages", new { title = "Onze Visie & Missie" });

        response.StatusCode.Should().Be(HttpStatusCode.Created);
        var page = await response.ReadJsonAsync();
        page.GetProperty("status").GetString().Should().Be("draft");
        page.GetProperty("published").ValueKind.Should().Be(System.Text.Json.JsonValueKind.Null);
        var dutch = page.GetProperty("draft").GetProperty("localized").GetProperty("nl");
        dutch.GetProperty("slug").GetString().Should().Be("onze-visie-missie");
        dutch.GetProperty("navigationLabel").GetString().Should().Be("Onze Visie & Missie");
        page.GetProperty("draftUpdatedBy").GetString().Should().Be(TestUser.Editor.Name);
    }

    [Fact]
    public async Task Create_without_a_title_is_a_validation_problem()
    {
        var response = await Editor.PostAsJsonAsync("/api/pages", new { title = " " });

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await response.ReadJsonAsync()).ValidationKeys().Should().Equal("Page.TitleRequired");
    }

    [Fact]
    public async Task Create_with_a_language_code_as_slug_is_refused_with_issues()
    {
        var response = await Editor.PostAsJsonAsync("/api/pages", new { title = "Engels", slug = "en" });

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        var problem = await response.ReadJsonAsync();
        problem.GetProperty("issues")[0].GetProperty("code").GetString().Should().Be("slug.reservedLanguageCode");
        problem.GetProperty("issues")[0].GetProperty("path").GetString().Should().Be("localized.nl.slug");
    }

    [Fact]
    public async Task Saving_a_draft_raises_the_revision_and_marks_the_page_changed()
    {
        var page = await PageApi.CreateAsync(Editor, "Concept", "concept");
        await PageApi.PublishAsync(Editor, PageApi.IdOf(page));
        page = await PageApi.GetAsync(Editor, PageApi.IdOf(page));

        var response = await PageApi.SaveDraftAsync(Editor, page, draft => draft["sections"]!.AsArray().Add(PageApi.RichText("Nieuw")));

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var saved = await response.ReadJsonAsync();
        saved.GetProperty("revision").GetInt32().Should().Be(page.GetProperty("revision").GetInt32() + 1);
        saved.GetProperty("issues").GetArrayLength().Should().Be(0);
        (await PageApi.GetAsync(Editor, PageApi.IdOf(page))).GetProperty("status").GetString().Should().Be("changed");
    }

    [Fact]
    public async Task Saving_with_a_stale_revision_is_a_409()
    {
        var page = await PageApi.CreateAsync(Editor, "Twee editors", "twee-editors");
        (await PageApi.SaveDraftAsync(Editor, page, _ => { })).StatusCode.Should().Be(HttpStatusCode.OK);

        var response = await PageApi.SaveDraftAsync(Editor, page, _ => { });

        response.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await response.ReadJsonAsync()).ValidationKeys().Should().Equal("Publishing.StaleRevision");
    }

    [Fact]
    public async Task Saving_incomplete_content_succeeds_with_warnings_but_publishing_is_blocked()
    {
        var page = await PageApi.CreateAsync(Editor, "Onvolledig", "onvolledig");

        var saved = await PageApi.SaveDraftAsync(Editor, page, draft => draft["sections"]!.AsArray().Add(PageApi.RichText("")));
        var publish = await Editor.PostAsync($"/api/pages/{PageApi.IdOf(page)}/publish", null);

        saved.StatusCode.Should().Be(HttpStatusCode.OK);
        var warning = (await saved.ReadJsonAsync()).GetProperty("issues")[0];
        warning.GetProperty("severity").GetString().Should().Be("warning");
        warning.GetProperty("code").GetString().Should().Be("value.required");
        warning.GetProperty("path").GetString().Should().Be("sections[0].values.body.nl");
        publish.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await publish.ReadJsonAsync()).GetProperty("issues")[0].GetProperty("severity").GetString().Should().Be("error");
    }

    [Fact]
    public async Task Saving_a_structural_error_is_refused_with_the_issues_and_changes_nothing()
    {
        var page = await PageApi.CreateAsync(Editor, "Fout", "fout");

        var response = await PageApi.SaveDraftAsync(Editor, page, draft => draft["sections"]!.AsArray().Add(new JsonObject
        {
            ["id"] = Guid.CreateVersion7().ToString(),
            ["type"] = "doesNotExist",
            ["values"] = new JsonObject(),
        }));

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        var issue = (await response.ReadJsonAsync()).GetProperty("issues")[0];
        issue.GetProperty("code").GetString().Should().Be("section.unknownType");
        issue.GetProperty("path").GetString().Should().Be("sections[0].type");
        (await PageApi.GetAsync(Editor, PageApi.IdOf(page))).GetProperty("revision").GetInt32().Should().Be(1);
    }

    [Fact]
    public async Task Publishing_creates_a_version_and_a_route()
    {
        var page = await PageApi.CreateAsync(Editor, "Publiek", "publiek");

        var published = await PageApi.PublishAsync(Editor, PageApi.IdOf(page));

        published.GetProperty("status").GetString().Should().Be("published");
        published.GetProperty("publishedBy").GetString().Should().Be(TestUser.Editor.Name);
        var versions = await (await Editor.GetAsync($"/api/pages/{PageApi.IdOf(page)}/versions")).ReadJsonAsync();
        versions.GetArrayLength().Should().Be(1);
        versions[0].GetProperty("number").GetInt32().Should().Be(1);
        (await DatabaseRunner.ScalarAsync<string>(fixture.ConnectionString,
                $"SELECT slug FROM page_routes WHERE page_id = '{PageApi.IdOf(page)}' AND language = 'nl'"))
            .Should().Be("publiek");
    }

    [Fact]
    public async Task Discard_puts_the_published_document_back()
    {
        var page = await PageApi.CreateAsync(Editor, "Terug", "terug");
        await PageApi.PublishAsync(Editor, PageApi.IdOf(page));
        page = await PageApi.GetAsync(Editor, PageApi.IdOf(page));
        await PageApi.SaveDraftAsync(Editor, page, draft => draft["sections"]!.AsArray().Add(PageApi.RichText("Weg")));

        var response = await Editor.PostAsync($"/api/pages/{PageApi.IdOf(page)}/discard", null);

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var discarded = await response.ReadJsonAsync();
        discarded.GetProperty("status").GetString().Should().Be("published");
        discarded.GetProperty("draft").GetProperty("sections").GetArrayLength().Should().Be(0);
    }

    [Fact]
    public async Task Discard_of_a_never_published_page_is_a_validation_problem()
    {
        var page = await PageApi.CreateAsync(Editor, "Nooit", "nooit");

        var response = await Editor.PostAsync($"/api/pages/{PageApi.IdOf(page)}/discard", null);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await response.ReadJsonAsync()).ValidationKeys().Should().Equal("Publishing.NothingPublished");
    }

    [Fact]
    public async Task Restoring_a_version_copies_it_into_the_draft()
    {
        var page = await PageApi.CreateAsync(Editor, "Historie", "historie");
        await PageApi.PublishAsync(Editor, PageApi.IdOf(page));
        page = await PageApi.GetAsync(Editor, PageApi.IdOf(page));
        await PageApi.SaveDraftAsync(Editor, page, draft => draft["sections"]!.AsArray().Add(PageApi.RichText("Tweede")));
        await PageApi.PublishAsync(Editor, PageApi.IdOf(page));

        var version = await (await Editor.GetAsync($"/api/pages/{PageApi.IdOf(page)}/versions/1")).ReadJsonAsync();
        var restored = await (await Editor.PostAsync($"/api/pages/{PageApi.IdOf(page)}/versions/1/restore", null)).ReadJsonAsync();

        version.GetProperty("document").GetProperty("sections").GetArrayLength().Should().Be(0);
        restored.GetProperty("draft").GetProperty("sections").GetArrayLength().Should().Be(0);
        restored.GetProperty("published").GetProperty("sections").GetArrayLength().Should().Be(1);
        restored.GetProperty("status").GetString().Should().Be("changed");
    }

    [Fact]
    public async Task An_unknown_version_is_a_404()
    {
        var response = await Editor.GetAsync($"/api/pages/{TestSite.AboutId}/versions/99");
        var restore = await Editor.PostAsync($"/api/pages/{TestSite.AboutId}/versions/99/restore", null);

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        restore.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Duplicate_copies_the_draft_with_new_ids_and_a_free_slug()
    {
        var response = await Editor.PostAsync($"/api/pages/{TestSite.HomeId}/duplicate", null);

        response.StatusCode.Should().Be(HttpStatusCode.Created);
        var copy = await response.ReadJsonAsync();
        copy.GetProperty("isHome").GetBoolean().Should().BeFalse();
        copy.GetProperty("status").GetString().Should().Be("draft");
        var sections = copy.GetProperty("draft").GetProperty("sections");
        sections.GetArrayLength().Should().Be(4);
        sections[0].GetProperty("id").GetGuid().Should().NotBe(TestSite.HeroSectionId);
        copy.GetProperty("draft").GetProperty("localized").GetProperty("nl").GetProperty("slug").GetString().Should().StartWith("start-");
    }

    [Fact]
    public async Task Scheduling_in_the_past_is_refused_and_a_future_moment_is_stored()
    {
        var page = await PageApi.CreateAsync(Editor, "Later", "later");
        var past = await Editor.PutAsJsonAsync($"/api/pages/{PageApi.IdOf(page)}/schedule", new { publishAt = DateTime.UtcNow.AddMinutes(-1) });
        var future = await Editor.PutAsJsonAsync($"/api/pages/{PageApi.IdOf(page)}/schedule", new { publishAt = DateTime.UtcNow.AddDays(1) });
        var cancelled = await Editor.PutAsJsonAsync($"/api/pages/{PageApi.IdOf(page)}/schedule", new { publishAt = (DateTime?)null });

        past.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await past.ReadJsonAsync()).ValidationKeys().Should().Equal("Page.ScheduleInPast");
        future.StatusCode.Should().Be(HttpStatusCode.OK);
        (await future.ReadJsonAsync()).GetProperty("scheduledPublishAt").GetDateTime().Should().BeAfter(DateTime.UtcNow);
        (await cancelled.ReadJsonAsync()).GetProperty("scheduledPublishAt").ValueKind.Should().Be(System.Text.Json.JsonValueKind.Null);
    }

    [Fact]
    public async Task Reorder_needs_every_page_exactly_once()
    {
        var pages = await (await Editor.GetAsync("/api/pages")).ReadJsonAsync();
        var ids = pages.EnumerateArray().Select(page => page.GetProperty("id").GetGuid()).ToList();

        var incomplete = await Editor.PutAsJsonAsync("/api/pages/order", new { pageIds = ids.Skip(1) });
        var reversed = await Editor.PutAsJsonAsync("/api/pages/order", new { pageIds = Enumerable.Reverse(ids) });

        incomplete.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await incomplete.ReadJsonAsync()).ValidationKeys().Should().Equal("Page.OrderMismatch");
        reversed.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }
}
