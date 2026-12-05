using System.Net;
using System.Text.Json;
using AwesomeAssertions;
using Brickhouse.Admin.Api.Publishing;
using Brickhouse.Infrastructure.IndexNow;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Time.Testing;

namespace Brickhouse.Admin.Api.Tests.Publishing;

/// <summary>The IndexNow job against a recording endpoint and a fake clock: batching, merging, never failing.</summary>
public class IndexNowSubmissionJobTests
{
    private static readonly TimeSpan BatchDelay = TimeSpan.FromSeconds(10);

    private readonly IndexNowQueue _queue = new();
    private readonly RecordingEndpoint _endpoint = new();
    private readonly FakeTimeProvider _time = new();

    [Fact]
    public async Task Paths_queued_within_the_batch_delay_go_out_in_one_request_each_once()
    {
        var job = Job();
        _queue.Notify(["/over", "/en/about"]);

        var batch = job.SubmitNextBatchAsync(CancellationToken.None);
        _queue.Notify(["/over", "/"]);
        _endpoint.Bodies.Should().BeEmpty();
        _time.Advance(BatchDelay);
        (await batch).Should().BeTrue();

        _endpoint.Bodies.Should().ContainSingle();
        UrlsOf(_endpoint.Bodies[0]).Should().Equal("https://example.be/over", "https://example.be/en/about", "https://example.be/");
    }

    [Fact]
    public async Task A_refusal_does_not_stop_the_next_batch()
    {
        var job = Job();
        _endpoint.Status = HttpStatusCode.TooManyRequests;
        _queue.Notify(["/een"]);
        var first = job.SubmitNextBatchAsync(CancellationToken.None);
        _time.Advance(BatchDelay);
        await first;

        _endpoint.Status = HttpStatusCode.OK;
        _queue.Notify(["/twee"]);
        var second = job.SubmitNextBatchAsync(CancellationToken.None);
        _time.Advance(BatchDelay);
        await second;

        _endpoint.Bodies.Select(UrlsOf).Should().BeEquivalentTo([new[] { "https://example.be/een" }, ["https://example.be/twee"]]);
    }

    [Fact]
    public async Task Disabled_the_job_ends_at_once_and_submits_nothing()
    {
        var job = Job(enabled: false);
        _queue.Notify(["/over"]);

        await job.StartAsync(CancellationToken.None);
        await job.ExecuteTask!;

        _endpoint.Bodies.Should().BeEmpty();
    }

    private IndexNowSubmissionJob Job(bool enabled = true)
    {
        var options = Options.Create(new IndexNowOptions
        {
            Enabled = enabled,
            Key = "4f9e2a7c1b3d5e6f8a0b2c4d6e8f0a1b",
            SiteUrl = "https://example.be",
            BatchDelay = BatchDelay,
        });
        var client = new IndexNowClient(new SingleClientFactory(_endpoint), options, NullLogger<IndexNowClient>.Instance);
        return new IndexNowSubmissionJob(_queue, client, options, NullLogger<IndexNowSubmissionJob>.Instance, _time);
    }

    private static List<string?> UrlsOf(string body) =>
        [.. JsonDocument.Parse(body).RootElement.GetProperty("urlList").EnumerateArray().Select(url => url.GetString())];

    /// <summary>Stands in for the IndexNow endpoint: keeps every request body and answers with <see cref="Status"/>.</summary>
    private sealed class RecordingEndpoint : HttpMessageHandler
    {
        public List<string> Bodies { get; } = [];

        public HttpStatusCode Status { get; set; } = HttpStatusCode.OK;

        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            Bodies.Add(await request.Content!.ReadAsStringAsync(cancellationToken));
            return new HttpResponseMessage(Status);
        }
    }

    private sealed class SingleClientFactory(HttpMessageHandler handler) : IHttpClientFactory
    {
        public HttpClient CreateClient(string name) => new(handler, disposeHandler: false);
    }
}
