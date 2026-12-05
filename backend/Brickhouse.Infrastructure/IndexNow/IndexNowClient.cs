using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Brickhouse.Infrastructure.IndexNow;

/// <summary>
/// Submits changed URLs to IndexNow: <c>POST {Endpoint}</c> with <c>{ host, key, keyLocation, urlList }</c>,
/// at most <see cref="MaxUrlsPerRequest"/> URLs per request. A 200 or 202 means IndexNow accepted the URLs,
/// not that a search engine crawled them.
/// </summary>
/// <remarks>
/// Never throws: a refusal, a timeout or a network error is logged as a warning with a hint and the URLs are
/// dropped; the sitemap still lists every page.
/// </remarks>
public sealed class IndexNowClient(
    IHttpClientFactory httpClientFactory, IOptions<IndexNowOptions> options, ILogger<IndexNowClient> logger)
{
    public const string HttpClientName = "indexnow";

    /// <summary>The most URLs IndexNow accepts in one request.</summary>
    public const int MaxUrlsPerRequest = 10_000;

    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    private readonly IndexNowOptions _options = options.Value;

    /// <summary>Submits the site-relative <paramref name="paths"/> as absolute URLs of the site.</summary>
    public async Task SubmitAsync(IReadOnlyCollection<string> paths, CancellationToken cancellationToken)
    {
        foreach (var urls in paths.Select(_options.UrlOf).Chunk(MaxUrlsPerRequest))
        {
            await SubmitBatchAsync(urls, cancellationToken);
        }
    }

    private async Task SubmitBatchAsync(string[] urls, CancellationToken cancellationToken)
    {
        try
        {
            using var client = httpClientFactory.CreateClient(HttpClientName);
            using var response = await client.PostAsJsonAsync(_options.Endpoint, Submission(urls), JsonOptions, cancellationToken);
            LogAnswer((int)response.StatusCode, urls.Length);
        }
        catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
        {
            logger.LogWarning("IndexNow did not answer in time; {UrlCount} URL(s) were not submitted.", urls.Length);
        }
        catch (HttpRequestException exception)
        {
            logger.LogWarning(
                "Could not reach IndexNow ({HttpRequestError}): {Error} {UrlCount} URL(s) were not submitted.",
                exception.HttpRequestError, exception.Message, urls.Length);
        }
    }

    private IndexNowSubmission Submission(string[] urls) => new(_options.Host, _options.Key, _options.KeyLocation, urls);

    private void LogAnswer(int statusCode, int urlCount)
    {
        if (statusCode is 200 or 202)
        {
            logger.LogInformation("IndexNow accepted {UrlCount} URL(s) (HTTP {StatusCode}).", urlCount, statusCode);
            return;
        }

        logger.LogWarning(
            "IndexNow refused {UrlCount} URL(s): HTTP {StatusCode}. {Hint}", urlCount, statusCode, IndexNowStatusHints.For(statusCode));
    }

    /// <summary>The request body; serialised in camelCase.</summary>
    private sealed record IndexNowSubmission(string Host, string Key, string KeyLocation, IReadOnlyList<string> UrlList);
}
