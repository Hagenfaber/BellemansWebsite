using System.Net;
using System.Text.Json;
using AwesomeAssertions;
using Brickhouse.Infrastructure.IndexNow;
using Brickhouse.Infrastructure.Tests.Contact;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Brickhouse.Infrastructure.Tests.IndexNow;

public class IndexNowClientTests
{
    private const string Key = "4f9e2a7c1b3d5e6f8a0b2c4d6e8f0a1b";

    private readonly HttpStub _http = new((_, _) => Task.FromResult(new HttpResponseMessage(HttpStatusCode.OK)));
    private readonly TestLogger<IndexNowClient> _logger = new();

    [Fact]
    public async Task SubmitAsync_PostsTheProtocolBodyAsJsonToTheEndpoint()
    {
        await Client().SubmitAsync(["/", "/en/about"], CancellationToken.None);

        var request = _http.Requests.Should().ContainSingle().Subject;
        request.Method.Should().Be(HttpMethod.Post);
        request.Uri.Should().Be(new Uri("https://api.indexnow.test/indexnow"));
        using var body = JsonDocument.Parse(request.Body!);
        body.RootElement.GetProperty("host").GetString().Should().Be("example.be");
        body.RootElement.GetProperty("key").GetString().Should().Be(Key);
        body.RootElement.GetProperty("keyLocation").GetString().Should().Be("https://example.be/indexnow-key.txt");
        body.RootElement.GetProperty("urlList").EnumerateArray().Select(url => url.GetString())
            .Should().Equal("https://example.be/", "https://example.be/en/about");
    }

    [Fact]
    public async Task SubmitAsync_SendsJsonContent()
    {
        string? contentType = null;
        _http.Respond = (request, _) =>
        {
            contentType = request.Content!.Headers.ContentType!.ToString();
            return Task.FromResult(new HttpResponseMessage(HttpStatusCode.Accepted));
        };

        await Client().SubmitAsync(["/"], CancellationToken.None);

        contentType.Should().Be("application/json; charset=utf-8");
    }

    [Fact]
    public async Task SubmitAsync_MoreThanTheLimit_SplitsIntoRequestsOfAtMostTheLimit()
    {
        var paths = Enumerable.Range(0, IndexNowClient.MaxUrlsPerRequest + 1).Select(index => $"/p{index}").ToList();

        await Client().SubmitAsync(paths, CancellationToken.None);

        _http.Requests.Select(request => JsonDocument.Parse(request.Body!).RootElement.GetProperty("urlList").GetArrayLength())
            .Should().Equal(IndexNowClient.MaxUrlsPerRequest, 1);
    }

    [Theory]
    [InlineData(HttpStatusCode.OK)]
    [InlineData(HttpStatusCode.Accepted)]
    public async Task SubmitAsync_Accepted_LogsTheUrlCountAsInformation(HttpStatusCode status)
    {
        _http.Respond = (_, _) => Task.FromResult(new HttpResponseMessage(status));

        await Client().SubmitAsync(["/", "/over"], CancellationToken.None);

        var entry = _logger.Entries.Should().ContainSingle().Subject;
        entry.Level.Should().Be(LogLevel.Information);
        entry.Values["UrlCount"].Should().Be(2);
    }

    [Theory]
    [InlineData(400, "malformed")]
    [InlineData(403, "key file")]
    [InlineData(422, "do not belong to the host")]
    [InlineData(429, "BatchDelay")]
    [InlineData(500, "sitemap")]
    [InlineData(503, "sitemap")]
    public async Task SubmitAsync_Refused_WarnsWithAHintPerStatus(int status, string hint)
    {
        _http.Respond = (_, _) => Task.FromResult(new HttpResponseMessage((HttpStatusCode)status));

        await Client().SubmitAsync(["/"], CancellationToken.None);

        var entry = _logger.Entries.Should().ContainSingle().Subject;
        entry.Level.Should().Be(LogLevel.Warning);
        entry.Values["StatusCode"].Should().Be(status);
        entry.Message.Should().Contain(hint);
    }

    [Fact]
    public async Task SubmitAsync_NetworkError_WarnsAndDoesNotThrow()
    {
        _http.Respond = (_, _) => throw new HttpRequestException(HttpRequestError.NameResolutionError, "No such host");

        var submit = () => Client().SubmitAsync(["/"], CancellationToken.None);

        await submit.Should().NotThrowAsync();
        _logger.Entries.Should().ContainSingle(entry => entry.Level == LogLevel.Warning && entry.Message.Contains("Could not reach IndexNow"));
    }

    [Fact]
    public async Task SubmitAsync_Timeout_WarnsAndDoesNotThrow()
    {
        _http.Respond = (_, _) => throw new TaskCanceledException("The request timed out.");

        var submit = () => Client().SubmitAsync(["/"], CancellationToken.None);

        await submit.Should().NotThrowAsync();
        _logger.Entries.Should().ContainSingle(entry => entry.Level == LogLevel.Warning && entry.Message.Contains("did not answer in time"));
    }

    [Fact]
    public async Task SubmitAsync_NothingToSubmit_SendsNothing()
    {
        await Client().SubmitAsync([], CancellationToken.None);

        _http.Requests.Should().BeEmpty();
    }

    private IndexNowClient Client() => new(
        new StubHttpClientFactory(_http),
        Options.Create(new IndexNowOptions
        {
            Enabled = true,
            Key = Key,
            SiteUrl = "https://example.be",
            Endpoint = "https://api.indexnow.test/indexnow",
        }),
        _logger);
}
