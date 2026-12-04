using Brickhouse.Database.Configuration;
using Brickhouse.Database.Seeding;
using Brickhouse.Infrastructure.Storage;
using Microsoft.Extensions.Options;

namespace Brickhouse.Admin.Api.Startup;

/// <summary>
/// Prepares what the API needs before it serves a request: the media bucket with its anonymous-read
/// policy (when <c>Media:Storage:EnsureBucket</c> is true), then migrations and seeding (when
/// <c>Database:MigrateOnStartup</c> is true; seeding stores media, so the bucket comes first). It runs in
/// <see cref="StartingAsync"/>, which the host awaits before any hosted service starts, the web server
/// included; a failure stops the host.
/// </summary>
public sealed class StartupInitializationService(
    IServiceScopeFactory scopeFactory,
    DatabaseSettings databaseSettings,
    IOptions<MediaStorageOptions> storageOptions)
    : IHostedLifecycleService
{
    public async Task StartingAsync(CancellationToken cancellationToken)
    {
        await using var scope = scopeFactory.CreateAsyncScope();
        if (storageOptions.Value.EnsureBucket)
        {
            await scope.ServiceProvider.GetRequiredService<MediaBucketInitializer>().EnsureBucketAsync(cancellationToken);
        }

        if (databaseSettings.MigrateOnStartup)
        {
            await scope.ServiceProvider.GetRequiredService<DatabaseInitializer>().InitializeAsync(cancellationToken);
        }
    }

    public Task StartAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    public Task StartedAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    public Task StoppingAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    public Task StoppedAsync(CancellationToken cancellationToken) => Task.CompletedTask;
}
