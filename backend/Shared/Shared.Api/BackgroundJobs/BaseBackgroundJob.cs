using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace Shared.Api.BackgroundJobs;

/// <summary>
/// Trimmed port of c7-apps' <c>Shared.BackgroundJobs.BaseBackgroundJob</c>: a periodic hosted job that
/// runs each iteration in its own DI scope and logs a failed iteration instead of dying, so the next
/// one still runs.
/// </summary>
public abstract class BaseBackgroundJob(IServiceScopeFactory scopeFactory, ILogger logger, TimeProvider time)
    : BackgroundService
{
    protected abstract string JobName { get; }

    /// <summary>The pause between the end of one iteration and the start of the next.</summary>
    protected abstract TimeSpan Interval { get; }

    /// <summary>Gives the host time to finish starting (and the database to migrate) before the first run.</summary>
    protected virtual TimeSpan StartupDelay => TimeSpan.FromSeconds(5);

    protected TimeProvider Time => time;

    /// <summary>Runs one iteration now, in its own scope; for tests and manual triggers.</summary>
    public async Task RunOnceAsync(CancellationToken cancellationToken)
    {
        await using var scope = scopeFactory.CreateAsyncScope();
        try
        {
            await ExecuteJobAsync(scope.ServiceProvider, cancellationToken);
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            logger.LogDebug("Background job {JobName} was cancelled.", JobName);
        }
        catch (Exception exception)
        {
            logger.LogError(exception, "Background job {JobName} failed; it runs again in {Interval}.", JobName, Interval);
        }
    }

    protected abstract Task ExecuteJobAsync(IServiceProvider scopedServices, CancellationToken cancellationToken);

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        await DelayAsync(StartupDelay, stoppingToken);
        while (!stoppingToken.IsCancellationRequested)
        {
            await RunOnceAsync(stoppingToken);
            await DelayAsync(Interval, stoppingToken);
        }
    }

    private Task DelayAsync(TimeSpan delay, CancellationToken cancellationToken) =>
        Task.Delay(delay, time, cancellationToken).ContinueWith(_ => { }, TaskScheduler.Default);
}
