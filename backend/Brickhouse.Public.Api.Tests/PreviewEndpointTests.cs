using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Brickhouse.Public.Api.Tests.Infrastructure;
using Brickhouse.Testing;

namespace Brickhouse.Public.Api.Tests;

/// <summary>The draft preview: token required, drafts and unpublished pages visible, never cached.</summary>
public class PreviewEndpointTests(PublicApiFixture fixture) : IClassFixture<PublicApiFixture>
{
    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("not-a-token")]
    [InlineData("eyJzdWIiOiJ4IiwiZXhwIjo5OTk5OTk5OTk5fQ.c2lnbmF0dXJl")]
    public async Task A_missing_or_invalid_token_is_a_401(string? token)
    {
        var response = await SendAsync("/api/preview/site/nl", token);

        response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        response.Headers.CacheControl!.NoStore.Should().BeTrue();
    }

    [Fact]
    public async Task An_unpublished_page_and_language_are_visible_in_preview()
    {
        var token = fixture.IssuePreviewToken();

        var secret = await SendAsync("/api/preview/routes/resolve?path=/geheim", token);
        var french = await SendAsync("/api/preview/site/fr", token);
        var dutch = await SendAsync("/api/preview/site/nl", token);

        secret.StatusCode.Should().Be(HttpStatusCode.OK);
        secret.Headers.CacheControl!.NoStore.Should().BeTrue();
        var page = (await secret.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("page");
        page.GetProperty("id").GetGuid().Should().Be(TestSite.SecretId);
        french.StatusCode.Should().Be(HttpStatusCode.OK);
        var navigation = (await dutch.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("navigation");
        navigation.EnumerateArray().Select(item => item.GetProperty("href").GetString()).Should().Contain("/geheim");
    }

    [Fact]
    public async Task Preview_shows_drafts_immediately_and_ignores_the_redirect_table()
    {
        var token = fixture.IssuePreviewToken();
        await DatabaseRunner.ExecuteAsync(fixture.ConnectionString,
            "UPDATE pages SET draft = jsonb_set(draft, '{localized,nl,metaTitle}', '\"Concept titel\"') "
            + $"WHERE id = '{TestSite.AboutId}'");
        await DatabaseRunner.ExecuteAsync(fixture.ConnectionString,
            "INSERT INTO redirects (id, from_path, to_path, status_code, is_automatic, created_at, created_by, hit_count) "
            + "VALUES (gen_random_uuid(), '/preview-oud', '/over', 301, false, now(), 'test', 0)");

        var draft = await (await SendAsync("/api/preview/routes/resolve?path=/over", token)).Content.ReadFromJsonAsync<JsonElement>();
        var published = await fixture.GetJsonAsync("/api/routes/resolve?path=/over");
        var redirect = await SendAsync("/api/preview/routes/resolve?path=/preview-oud", token);

        draft.GetProperty("page").GetProperty("seo").GetProperty("title").GetString().Should().Be("Concept titel");
        published.GetProperty("page").GetProperty("seo").GetProperty("title").GetString().Should().Be("Over ons");
        redirect.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    private Task<HttpResponseMessage> SendAsync(string path, string? token)
    {
        var request = new HttpRequestMessage(HttpMethod.Get, path);
        if (token is not null)
        {
            request.Headers.Add("X-Preview-Token", token);
        }

        return fixture.CreateClient().SendAsync(request);
    }
}
