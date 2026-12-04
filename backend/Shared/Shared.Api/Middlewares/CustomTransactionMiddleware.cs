using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Microsoft.Extensions.Logging;
using Shared.Database;

namespace Shared.Api.Middlewares;

public static class CustomTransactionMiddlewareExtensions
{
    public static IApplicationBuilder UseCustomTransactionMiddleware<TContext>(this IApplicationBuilder app)
        where TContext : DbContext =>
        app.UseMiddleware<CustomTransactionMiddleware<TContext>>();
}

/// <summary>
/// Wraps every non-GET request in one database transaction and saves the scope's DbContext once,
/// after the endpoint succeeded. Repositories only register changes; nothing calls
/// <c>SaveChangesAsync</c> in a controller, and there is no unit-of-work abstraction.
/// </summary>
/// <remarks>
/// Trimmed port of c7-apps' <c>TransactionMiddlewareBase</c>. The response is held until the
/// transaction is decided, so a save that fails cannot leave a 2xx already on its way to the client:
/// the exception propagates to the exception handler, which answers instead. A status of 400 or
/// above rolls back.
/// </remarks>
public sealed class CustomTransactionMiddleware<TContext>(
    RequestDelegate next,
    ILogger<CustomTransactionMiddleware<TContext>> logger)
    where TContext : DbContext
{
    public async Task InvokeAsync(HttpContext context, ICustomDbContextFactory<TContext> dbContextFactory)
    {
        if (!RequiresTransaction(context))
        {
            await next(context);
            return;
        }

        var dbContext = dbContextFactory.CreateDbContext();
        await using var transaction = await dbContext.Database.BeginTransactionAsync(context.RequestAborted);
        await using var heldBody = new MemoryStream();
        var clientBody = context.Response.Body;
        context.Response.Body = heldBody;
        try
        {
            await next(context);
            await CommitOrRollBackAsync(context, dbContext, transaction);
        }
        catch (Exception exception)
        {
            logger.LogDebug(exception, "The request failed; rolling back its transaction.");
            await TryRollBackAsync(transaction);
            context.Response.Headers.Clear();
            throw;
        }
        finally
        {
            context.Response.Body = clientBody;
        }

        heldBody.Position = 0;
        await heldBody.CopyToAsync(clientBody, context.RequestAborted);
    }

    private static bool RequiresTransaction(HttpContext context)
    {
        var method = context.Request.Method;
        if (HttpMethods.IsGet(method) || HttpMethods.IsHead(method) || HttpMethods.IsOptions(method))
        {
            return false;
        }

        return context.GetEndpoint()?.Metadata.GetMetadata<SkipTransactionAttribute>() is null;
    }

    private static async Task CommitOrRollBackAsync(
        HttpContext context, TContext dbContext, IDbContextTransaction transaction)
    {
        if (context.Response.StatusCode >= StatusCodes.Status400BadRequest)
        {
            await transaction.RollbackAsync(context.RequestAborted);
            return;
        }

        await dbContext.SaveChangesAsync(context.RequestAborted);
        await transaction.CommitAsync(context.RequestAborted);
    }

    /// <summary>
    /// A failed write can break the connection, so the rollback itself may throw; that must not
    /// replace the error that caused it.
    /// </summary>
    private async Task TryRollBackAsync(IDbContextTransaction transaction)
    {
        try
        {
            await transaction.RollbackAsync(CancellationToken.None);
        }
        catch (Exception rollbackException)
        {
            logger.LogError(rollbackException, "Rollback failed after a request error.");
        }
    }
}
