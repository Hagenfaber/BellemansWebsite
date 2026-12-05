using System.Net;
using System.Text.Json.Nodes;
using AwesomeAssertions;
using Brickhouse.Admin.Api.Tests.Infrastructure;
using Brickhouse.Domain.Search;
using Brickhouse.Infrastructure.IndexNow;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace Brickhouse.Admin.Api.Tests.Pages;

/// <summary>
/// Publishing and deleting through the API tell search engines which paths changed, and the focus keyphrase
/// travels with the page document. The notifier is a bare <see cref="IndexNowQueue"/> nobody empties, since
/// IndexNow is off in tests.
/// </summary>
public class SearchEngineNotificationTests(SearchEngineNotificationTests.Fixture fixture)
    : IClassFixture<SearchEngineNotificationTests.Fixture>
{
    private HttpClient Editor => fixture.CreateClient(TestUser.Editor);

    [Fact]
    public async Task Publishing_and_deleting_a_page_queue_its_paths()
    {
        fixture.Queue.TakeAll();
        var page = await PageApi.CreateAsync(Editor, "Zichtbaar", "zichtbaar");

        await PageApi.PublishAsync(Editor, PageApi.IdOf(page));
        fixture.Queue.TakeAll().Should().Equal("/zichtbaar");

        var deleted = await fixture.CreateClient(TestUser.Admin).DeleteAsync($"/api/pages/{PageApi.IdOf(page)}");
        deleted.StatusCode.Should().Be(HttpStatusCode.NoContent);
        fixture.Queue.TakeAll().Should().Equal("/zichtbaar");
    }

    [Fact]
    public async Task The_focus_keyphrase_is_saved_with_the_draft()
    {
        var page = await PageApi.CreateAsync(Editor, "Sleutel", "sleutel");

        var saved = await PageApi.SaveDraftAsync(Editor, page, draft => Dutch(draft)["focusKeyphrase"] = "sportpsycholoog antwerpen");

        saved.StatusCode.Should().Be(HttpStatusCode.OK);
        (await PageApi.GetAsync(Editor, PageApi.IdOf(page))).GetProperty("draft").GetProperty("localized").GetProperty("nl")
            .GetProperty("focusKeyphrase").GetString().Should().Be("sportpsycholoog antwerpen");
    }

    [Fact]
    public async Task A_focus_keyphrase_over_the_limit_is_refused()
    {
        var page = await PageApi.CreateAsync(Editor, "Te lang", "te-lang");

        var saved = await PageApi.SaveDraftAsync(Editor, page, draft => Dutch(draft)["focusKeyphrase"] = new string('a', 101));

        saved.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        var issue = (await saved.ReadJsonAsync()).GetProperty("issues")[0];
        issue.GetProperty("code").GetString().Should().Be("value.tooLong");
        issue.GetProperty("path").GetString().Should().Be("localized.nl.focusKeyphrase");
    }

    private static JsonObject Dutch(JsonObject draft) => draft["localized"]!["nl"]!.AsObject();

    /// <summary>The Admin API with its search engine notifier swapped for a queue the tests read.</summary>
    public sealed class Fixture : AdminApiFixture
    {
        public IndexNowQueue Queue { get; } = new();

        protected override void ConfigureServices(IServiceCollection services) =>
            services.Replace(ServiceDescriptor.Singleton<ISearchEngineNotifier>(Queue));
    }
}
