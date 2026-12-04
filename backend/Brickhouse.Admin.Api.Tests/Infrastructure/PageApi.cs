using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using AwesomeAssertions;

namespace Brickhouse.Admin.Api.Tests.Infrastructure;

/// <summary>Page calls the tests repeat: create a page, read it, save a changed draft.</summary>
public static class PageApi
{
    public static async Task<JsonElement> CreateAsync(HttpClient client, string title, string? slug = null)
    {
        var response = await client.PostAsJsonAsync("/api/pages", new { title, slug });
        response.EnsureSuccessStatusCode();
        return await response.ReadJsonAsync();
    }

    public static async Task<JsonElement> GetAsync(HttpClient client, Guid id) =>
        await (await client.GetAsync($"/api/pages/{id}")).ReadJsonAsync();

    /// <summary>Saves the page's draft after <paramref name="change"/> edits it, based on the given revision.</summary>
    public static Task<HttpResponseMessage> SaveDraftAsync(HttpClient client, JsonElement page, Action<JsonObject> change)
    {
        var draft = JsonNode.Parse(page.GetProperty("draft").GetRawText())!.AsObject();
        change(draft);
        var body = new JsonObject { ["revision"] = page.GetProperty("revision").GetInt32(), ["document"] = draft };
        return client.PutAsJsonAsync($"/api/pages/{IdOf(page)}/draft", body);
    }

    public static Guid IdOf(JsonElement page) => page.GetProperty("id").GetGuid();

    public static async Task<JsonElement> PublishAsync(HttpClient client, Guid id)
    {
        var response = await client.PostAsync($"/api/pages/{id}/publish", null);
        response.StatusCode.Should().Be(System.Net.HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        return await response.ReadJsonAsync();
    }

    /// <summary>A rich-text section in the test site's section library.</summary>
    public static JsonObject RichText(string body) => new()
    {
        ["id"] = Guid.CreateVersion7().ToString(),
        ["type"] = "richText",
        ["hidden"] = false,
        ["values"] = new JsonObject { ["body"] = new JsonObject { ["nl"] = body } },
    };
}
