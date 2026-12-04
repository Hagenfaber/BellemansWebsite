using System.Net.Http.Json;
using AwesomeAssertions;
using Brickhouse.Admin.Api.Publishing;
using Brickhouse.Admin.Api.Tests.Infrastructure;
using Brickhouse.Testing;
using Microsoft.Extensions.DependencyInjection;

namespace Brickhouse.Admin.Api.Tests.Pages;

/// <summary>The scheduled-publishing job, run directly instead of waiting a minute.</summary>
public class ScheduledPublishingTests(AdminApiFixture fixture) : IClassFixture<AdminApiFixture>
{
    private HttpClient Editor => fixture.CreateClient(TestUser.Editor);

    [Fact]
    public async Task A_due_page_is_published_by_the_scheduler()
    {
        var page = await PageApi.CreateAsync(Editor, "Gepland", "gepland");
        await ScheduleAsync(PageApi.IdOf(page));

        await RunJobAsync();

        var published = await PageApi.GetAsync(Editor, PageApi.IdOf(page));
        published.GetProperty("status").GetString().Should().Be("published");
        published.GetProperty("publishedBy").GetString().Should().Be("scheduler");
        published.GetProperty("scheduledPublishAt").ValueKind.Should().Be(System.Text.Json.JsonValueKind.Null);
    }

    [Fact]
    public async Task A_due_page_that_cannot_be_published_loses_its_schedule_and_is_reported()
    {
        var page = await PageApi.CreateAsync(Editor, "Kapot gepland", "kapot-gepland");
        await PageApi.SaveDraftAsync(Editor, page, draft => draft["sections"]!.AsArray().Add(PageApi.RichText("")));
        await ScheduleAsync(PageApi.IdOf(page));

        await RunJobAsync();

        var after = await PageApi.GetAsync(Editor, PageApi.IdOf(page));
        after.GetProperty("status").GetString().Should().Be("draft");
        after.GetProperty("scheduledPublishAt").ValueKind.Should().Be(System.Text.Json.JsonValueKind.Null);
        var activity = await (await Editor.GetAsync("/api/activity?limit=10")).ReadJsonAsync();
        activity.EnumerateArray().Should().Contain(entry =>
            entry.GetProperty("action").GetString() == "page.scheduledPublishFailed"
            && entry.GetProperty("targetId").GetGuid() == PageApi.IdOf(page));
    }

    private async Task ScheduleAsync(Guid id)
    {
        var response = await Editor.PutAsJsonAsync($"/api/pages/{id}/schedule", new { publishAt = DateTime.UtcNow.AddSeconds(1) });
        response.EnsureSuccessStatusCode();
        await DatabaseRunner.ExecuteAsync(fixture.ConnectionString,
            $"UPDATE pages SET scheduled_publish_at = now() - interval '1 second' WHERE id = '{id}'");
    }

    private Task RunJobAsync() =>
        fixture.Factory.Services.GetServices<Microsoft.Extensions.Hosting.IHostedService>()
            .OfType<ScheduledPublishingJob>()
            .Single()
            .RunOnceAsync(CancellationToken.None);

}
