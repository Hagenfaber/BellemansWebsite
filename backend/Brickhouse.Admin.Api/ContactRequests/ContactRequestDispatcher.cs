using Brickhouse.Database;
using Brickhouse.Domain.Contact;
using Brickhouse.Infrastructure.Contact;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Shared.Api.BackgroundJobs;
using Shared.Database;

namespace Brickhouse.Admin.Api.ContactRequests;

/// <summary>
/// Delivers the e-mails of the contact requests the Public API stored: every
/// <c>ContactRequests:DispatchIntervalSeconds</c> it sends the due ones (a request's notification before its
/// automatic reply) one at a time, at least <c>SendSpacingMilliseconds</c> apart, and saves each attempt in
/// its own scope, so one failure never loses another e-mail's record.
/// </summary>
/// <remarks>
/// One Admin API instance runs it. A send whose record cannot be saved (the host stops, the database
/// fails) is sent again later: delivery is at least once.
/// </remarks>
public sealed class ContactRequestDispatcher(
    IServiceScopeFactory scopeFactory,
    IOptions<ContactRequestsOptions> options,
    ContactNotificationsStartupCheck startupCheck,
    ILogger<ContactRequestDispatcher> logger,
    TimeProvider time)
    : BaseBackgroundJob(scopeFactory, logger, time)
{
    /// <summary>The most requests one run sends e-mails for; the rest wait for the next run.</summary>
    public const int BatchSize = 50;

    private readonly IServiceScopeFactory _scopeFactory = scopeFactory;
    private readonly ContactRequestsOptions _options = options.Value;
    private readonly ContactNotificationsStartupCheck _startupCheck = startupCheck;
    private readonly ILogger<ContactRequestDispatcher> _logger = logger;
    private long? _lastSendStarted;

    protected override string JobName => "Contact request delivery";

    protected override TimeSpan Interval => _options.DispatchInterval;

    public override Task StartAsync(CancellationToken cancellationToken)
    {
        _startupCheck.Run();
        return base.StartAsync(cancellationToken);
    }

    protected override async Task ExecuteJobAsync(IServiceProvider scopedServices, CancellationToken cancellationToken)
    {
        var due = await scopedServices.GetRequiredService<ContactDeliveryService>().ListDueAsync(BatchSize, cancellationToken);
        foreach (var delivery in due)
        {
            await WaitForSpacingAsync(cancellationToken);
            await DeliverAsync(delivery, cancellationToken);
        }
    }

    /// <summary>Waits until the spacing since the previous send has passed, across runs too.</summary>
    private async Task WaitForSpacingAsync(CancellationToken cancellationToken)
    {
        if (_lastSendStarted is null)
        {
            return;
        }

        var remaining = _options.SendSpacing - Time.GetElapsedTime(_lastSendStarted.Value);
        if (remaining > TimeSpan.Zero)
        {
            await Task.Delay(remaining, Time, cancellationToken);
        }
    }

    private async Task DeliverAsync(ContactDueDelivery delivery, CancellationToken cancellationToken)
    {
        _lastSendStarted = Time.GetTimestamp();
        await using var scope = _scopeFactory.CreateAsyncScope();
        var outcome = await scope.ServiceProvider.GetRequiredService<ContactDeliveryService>().DispatchAsync(delivery, cancellationToken);
        if (outcome is null)
        {
            return;
        }

        ContactDeliveryLog.Write(_logger, outcome);
        await SaveAsync(scope.ServiceProvider, outcome);
    }

    /// <summary>
    /// Saves without the stopping token: the email went out, so its record must not be dropped on
    /// shutdown. A request deleted by an admin meanwhile cannot take its attempt; that is only logged.
    /// </summary>
    private async Task SaveAsync(IServiceProvider scopedServices, ContactDispatchOutcome outcome)
    {
        try
        {
            await scopedServices.GetRequiredService<ICustomDbContextFactory<BrickhouseDbContext>>()
                .CreateDbContext()
                .SaveChangesAsync(CancellationToken.None);
        }
        catch (DbUpdateException exception)
        {
            _logger.LogWarning(exception,
                "The {ContactEmailKind} delivery attempt of contact request {ContactRequestId} was not saved; the request was probably deleted meanwhile.",
                outcome.Kind, outcome.RequestId);
        }
    }
}
