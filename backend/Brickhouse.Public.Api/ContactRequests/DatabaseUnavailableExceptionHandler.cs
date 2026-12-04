using System.Text.Json;
using Microsoft.AspNetCore.Diagnostics;
using Npgsql;
using Shared.Api.Mvc;

namespace Brickhouse.Public.Api.ContactRequests;

/// <summary>
/// Answers 503 when Postgres cannot be reached or timed out (a transient <see cref="NpgsqlException"/> or
/// a <see cref="TimeoutException"/> anywhere in the chain), so the website can tell the visitor to try
/// again or write directly, instead of a 500. Runs before the shared handler, which answers the rest.
/// </summary>
public sealed class DatabaseUnavailableExceptionHandler(
    ResultProblemDetailsFactory problemDetailsFactory, ILogger<DatabaseUnavailableExceptionHandler> logger)
    : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext, Exception exception, CancellationToken cancellationToken)
    {
        if (!IsDatabaseUnavailable(exception))
        {
            return false;
        }

        logger.LogWarning(exception, "The database is unavailable for {Method} {Path}; answering 503.",
            httpContext.Request.Method, httpContext.Request.Path);
        var problem = problemDetailsFactory.CreateProblem(httpContext, StatusCodes.Status503ServiceUnavailable);
        httpContext.Response.StatusCode = StatusCodes.Status503ServiceUnavailable;
        await httpContext.Response.WriteAsJsonAsync(
            problem, problem.GetType(), (JsonSerializerOptions?)null, ProblemDetailsResult.ContentType, cancellationToken);
        return true;
    }

    public static bool IsDatabaseUnavailable(Exception exception)
    {
        for (Exception? current = exception; current is not null; current = current.InnerException)
        {
            if (current is NpgsqlException { IsTransient: true } or TimeoutException)
            {
                return true;
            }
        }

        return false;
    }
}
