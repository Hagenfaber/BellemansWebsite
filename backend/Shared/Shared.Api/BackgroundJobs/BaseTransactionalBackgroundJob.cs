using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Shared.Database;

namespace Shared.Api.BackgroundJobs;

/// <summary>
/// A <see cref="BaseBackgroundJob"/> whose iteration is one transaction: the body registers changes
/// through repositories, and the base saves the scope's DbContext once and commits, as the transaction
/// middleware does for a request (c7-apps' <c>TransactionMode.PerIteration</c>).
/// </summary>
public abstract class BaseTransactionalBackgroundJob<TContext>(
    IServiceScopeFactory scopeFactory, ILogger logger, TimeProvider time)
    : BaseBackgroundJob(scopeFactory, logger, time)
    where TContext : DbContext
{
    protected abstract Task ExecuteInTransactionAsync(IServiceProvider scopedServices, CancellationToken cancellationToken);

    protected sealed override async Task ExecuteJobAsync(IServiceProvider scopedServices, CancellationToken cancellationToken)
    {
        var context = scopedServices.GetRequiredService<ICustomDbContextFactory<TContext>>().CreateDbContext();
        await using var transaction = await context.Database.BeginTransactionAsync(cancellationToken);
        await ExecuteInTransactionAsync(scopedServices, cancellationToken);
        await context.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
    }
}
