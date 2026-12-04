using System.Net;
using System.Net.Http.Json;
using System.Text.Json.Nodes;
using AwesomeAssertions;
using Brickhouse.Admin.Api.Tests.Infrastructure;

namespace Brickhouse.Admin.Api.Tests.Globals;

/// <summary>The globals: one document, so the tests run in order within the class and each reads it fresh.</summary>
public class GlobalsEndpointTests(AdminApiFixture fixture) : IClassFixture<AdminApiFixture>
{
    private HttpClient Editor => fixture.CreateClient(TestUser.Editor);

    [Fact]
    public async Task Globals_draft_publish_discard_and_versions()
    {
        var seeded = await GetAsync();
        seeded.GetProperty("status").GetString().Should().Be("published");
        seeded.GetProperty("draft").GetProperty("values").GetProperty("primaryColor").GetString().Should().Be("#336699");

        var saved = await SaveAsync(seeded, values => values["footerText"] = new JsonObject { ["nl"] = "Nieuwe voet" });
        saved.StatusCode.Should().Be(HttpStatusCode.OK);
        (await GetAsync()).GetProperty("status").GetString().Should().Be("changed");

        var discarded = await (await Editor.PostAsync("/api/globals/discard", null)).ReadJsonAsync();
        discarded.GetProperty("status").GetString().Should().Be("published");

        await SaveAsync(await GetAsync(), values => values["footerText"] = new JsonObject { ["nl"] = "Versie twee" });
        var published = await Editor.PostAsync("/api/globals/publish", null);
        published.StatusCode.Should().Be(HttpStatusCode.OK);
        var versions = await (await Editor.GetAsync("/api/globals/versions")).ReadJsonAsync();
        versions.EnumerateArray().Select(version => version.GetProperty("number").GetInt32()).Should().Equal(2, 1);

        var first = await (await Editor.GetAsync("/api/globals/versions/1")).ReadJsonAsync();
        first.GetProperty("document").GetProperty("values").GetProperty("footerText").GetProperty("nl").GetString().Should().Be("Voettekst");
        var restored = await (await Editor.PostAsync("/api/globals/versions/1/restore", null)).ReadJsonAsync();
        restored.GetProperty("draft").GetProperty("values").GetProperty("footerText").GetProperty("nl").GetString().Should().Be("Voettekst");
        restored.GetProperty("status").GetString().Should().Be("changed");
    }

    [Fact]
    public async Task A_stale_revision_is_a_409_and_a_wrong_value_kind_a_400_with_issues()
    {
        var globals = await GetAsync();
        await SaveAsync(globals, _ => { });

        var stale = await SaveAsync(globals, _ => { });
        var wrong = await SaveAsync(await GetAsync(), values => values["radius"] = 40);

        stale.StatusCode.Should().Be(HttpStatusCode.Conflict);
        wrong.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        var issue = (await wrong.ReadJsonAsync()).GetProperty("issues")[0];
        issue.GetProperty("code").GetString().Should().Be("number.outOfRange");
        issue.GetProperty("path").GetString().Should().Be("values.radius");
    }

    [Fact]
    public async Task Publishing_without_a_required_value_is_blocked()
    {
        await SaveAsync(await GetAsync(), values => values.Remove("siteName"));

        var response = await Editor.PostAsync("/api/globals/publish", null);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await response.ReadJsonAsync()).GetProperty("issues")[0].GetProperty("path").GetString().Should().Be("values.siteName.nl");
        await Editor.PostAsync("/api/globals/discard", null);
    }

    [Fact]
    public async Task An_unknown_version_is_a_404()
    {
        (await Editor.GetAsync("/api/globals/versions/99")).StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await Editor.PostAsync("/api/globals/versions/99/restore", null)).StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    private async Task<System.Text.Json.JsonElement> GetAsync() => await (await Editor.GetAsync("/api/globals")).ReadJsonAsync();

    private Task<HttpResponseMessage> SaveAsync(System.Text.Json.JsonElement globals, Action<JsonObject> change)
    {
        var draft = JsonNode.Parse(globals.GetProperty("draft").GetRawText())!.AsObject();
        change(draft["values"]!.AsObject());
        return Editor.PutAsJsonAsync("/api/globals/draft", new JsonObject
        {
            ["revision"] = globals.GetProperty("revision").GetInt32(),
            ["document"] = draft,
        });
    }
}
