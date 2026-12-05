using Brickhouse.Infrastructure.IndexNow;
using Microsoft.Extensions.Options;

namespace Brickhouse.Admin.Api.Publishing;

/// <summary>
/// Empties the <see cref="IndexNowQueue"/>: when the first changed path arrives it waits
/// <c>IndexNow:BatchDelay</c>, so a burst of publications (and their redirects) becomes one submission, then
/// submits every queued path once. Does nothing when IndexNow is off.
/// </summary>
/// <remarks>
/// The wait also lets the publishing request commit before search engines come to look. Paths still queued
/// when the host stops are lost; the sitemap is the fallback.
/// </remarks>
public sealed class IndexNowSubmissionJob(
    IndexNowQueue queue,
    IndexNowClient client,
    IOptions<IndexNowOptions> options,
    ILogger<IndexNowSubmissionJob> logger,
    TimeProvider time) : BackgroundService
{
    private readonly IndexNowOptions _options = options.Value;

    /// <summary>Waits for changed paths, collects them for the batch delay and submits them; false when the queue closed.</summary>
    public async Task<bool> SubmitNextBatchAsync(CancellationToken cancellationToken)
    {
        if (!await queue.WaitAsync(cancellationToken))
        {
            return false;
        }

        await Task.Delay(_options.BatchDelay, time, cancellationToken);
        await client.SubmitAsync(queue.TakeAll(), cancellationToken);
        return true;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        if (!_options.Enabled)
        {
            logger.LogInformation("IndexNow is off: search engines learn about changed pages from the sitemap only.");
            return;
        }

        logger.LogInformation("IndexNow is on: changed pages of {Host} are submitted to {Endpoint}.", _options.Host, _options.Endpoint);
        var running = true;
        while (running && !stoppingToken.IsCancellationRequested)
        {
            running = await RunOnceAsync(stoppingToken);
        }
    }

    /// <summary>One batch; a failure is logged and the job carries on with the next.</summary>
    private async Task<bool> RunOnceAsync(CancellationToken stoppingToken)
    {
        try
        {
            return await SubmitNextBatchAsync(stoppingToken);
        }
        catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
        {
            return false;
        }
        catch (Exception exception)
        {
            logger.LogError(exception, "Submitting changed pages to IndexNow failed; the next change is submitted again.");
            return true;
        }
    }
}
