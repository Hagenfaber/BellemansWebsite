using Brickhouse.Domain.Contact;
using Brickhouse.Infrastructure.Contact;
using Microsoft.Extensions.Options;
using Shared.Api.BackgroundJobs;

namespace Brickhouse.Admin.Api.ContactRequests;

/// <summary>
/// Once a day (and shortly after startup) deletes the contact requests older than
/// <c>ContactRequests:RetentionDays</c>, with their attempts, whatever their status.
/// </summary>
public sealed class ContactRequestRetentionJob(
    IServiceScopeFactory scopeFactory,
    IOptions<ContactRequestsOptions> options,
    ILogger<ContactRequestRetentionJob> logger,
    TimeProvider time)
    : BaseBackgroundJob(scopeFactory, logger, time)
{
    private readonly int _retentionDays = options.Value.RetentionDays;
    private readonly ILogger<ContactRequestRetentionJob> _logger = logger;

    protected override string JobName => "Contact request retention";

    protected override TimeSpan Interval => TimeSpan.FromDays(1);

    protected override async Task ExecuteJobAsync(IServiceProvider scopedServices, CancellationToken cancellationToken)
    {
        var deleted = await scopedServices.GetRequiredService<ContactDeliveryService>()
            .PurgeAsync(_retentionDays, cancellationToken);
        if (deleted > 0)
        {
            _logger.LogInformation(
                "Deleted {Count} contact request(s) older than {RetentionDays} days.", deleted, _retentionDays);
        }
    }
}
