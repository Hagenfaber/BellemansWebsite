using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Brickhouse.Admin.Api.Tests.Infrastructure;
using Brickhouse.Testing;

namespace Brickhouse.Admin.Api.Tests.Tools;

/// <summary>Features, preview tokens, activity, export and the content model, on a host without DeepL.</summary>
public class ToolEndpointTests(AdminApiFixture fixture) : IClassFixture<AdminApiFixture>
{
    private HttpClient Editor => fixture.CreateClient(TestUser.Editor);

    [Fact]
    public async Task Features_report_machine_translation_off_and_translating_is_a_404()
    {
        var features = await (await Editor.GetAsync("/api/features")).ReadJsonAsync();
        var response = await Editor.PostAsJsonAsync("/api/translations", new { sourceLanguage = "nl", targetLanguage = "en", format = "text", texts = new[] { "Hallo" } });

        features.GetProperty("machineTranslation").GetBoolean().Should().BeFalse();
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await response.ReadJsonAsync()).ValidationKeys().Should().Equal("Translation.NotConfigured");
    }

    [Fact]
    public async Task A_preview_token_is_issued_for_thirty_minutes()
    {
        var response = await Editor.PostAsync("/api/preview-tokens", null);

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var token = await response.ReadJsonAsync();
        token.GetProperty("token").GetString().Should().Contain(".");
        token.GetProperty("expiresAt").GetDateTime().Should().BeCloseTo(DateTime.UtcNow.AddMinutes(30), TimeSpan.FromMinutes(1));
    }

    [Fact]
    public async Task The_content_model_is_served_verbatim()
    {
        var response = await Editor.GetAsync("/api/content-model");

        response.Content.Headers.ContentType!.MediaType.Should().Be("application/json");
        (await response.Content.ReadAsStringAsync()).Should().Be(TestSite.ReadFile("section-types.json"));
    }

    [Fact]
    public async Task Activity_lists_what_happened_newest_first()
    {
        await PageApi.CreateAsync(Editor, "Activiteit", "activiteit");

        var activity = await (await Editor.GetAsync("/api/activity?limit=5")).ReadJsonAsync();

        activity.GetArrayLength().Should().BeLessThanOrEqualTo(5);
        var latest = activity[0];
        latest.GetProperty("action").GetString().Should().Be("page.created");
        latest.GetProperty("user").GetString().Should().Be(TestUser.Editor.Name);
        latest.GetProperty("targetType").GetString().Should().Be("page");
        latest.GetProperty("targetLabel").GetString().Should().Be("Activiteit");
    }

    [Fact]
    public async Task Export_is_one_json_file_with_everything()
    {
        var response = await fixture.CreateClient(TestUser.Admin).GetAsync("/api/export");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        response.Content.Headers.ContentDisposition!.FileName.Should().StartWith("site-export-");
        var export = await response.ReadJsonAsync();
        export.GetProperty("formatVersion").GetInt32().Should().Be(1);
        export.GetProperty("languages").GetArrayLength().Should().Be(3);
        export.GetProperty("pages").EnumerateArray().Should().Contain(page => page.GetProperty("id").GetGuid() == TestSite.AboutId);
        export.GetProperty("globals").GetProperty("draft").GetProperty("values").GetProperty("siteName").GetProperty("nl").GetString().Should().Be("Testsite");
        var hero = export.GetProperty("media").EnumerateArray().Single(media => media.GetProperty("id").GetGuid() == TestSite.HeroImageId);
        hero.GetProperty("files").GetArrayLength().Should().Be(4);
    }
}
