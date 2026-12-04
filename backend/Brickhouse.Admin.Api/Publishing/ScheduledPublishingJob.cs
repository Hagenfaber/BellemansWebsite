using Brickhouse.Database;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Publishing;
using Shared.Api.BackgroundJobs;

namespace Brickhouse.Admin.Api.Publishing;

/// <summary>Publishes pages whose scheduled moment has come, every minute, as the user <c>scheduler</c>.</summary>
public sealed class ScheduledPublishingJob(
    IServiceScopeFactory scopeFactory, ILogger<ScheduledPublishingJob> logger, TimeProvider time)
    : BaseTransactionalBackgroundJob<BrickhouseDbContext>(scopeFactory, logger, time)
{
    protected override string JobName => nameof(ScheduledPublishingJob);

    protected override TimeSpan Interval => TimeSpan.FromMinutes(1);

    protected override async Task ExecuteInTransactionAsync(IServiceProvider scopedServices, CancellationToken cancellationToken)
    {
        var publishing = scopedServices.GetRequiredService<PagePublishingService>();
        var edit = new Edit(Edit.SchedulerUser, Time.GetUtcNow().UtcDateTime);
        var outcome = await publishing.PublishDueAsync(edit, cancellationToken);
        if (outcome.Published + outcome.Failed > 0)
        {
            logger.LogInformation(
                "Scheduled publishing: {Published} pages published, {Failed} could not be published and lost their schedule.",
                outcome.Published, outcome.Failed);
        }
    }
}
