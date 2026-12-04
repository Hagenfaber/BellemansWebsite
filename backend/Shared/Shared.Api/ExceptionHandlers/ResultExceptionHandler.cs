using System.Text.Json;
using JV.ResultUtilities.Exceptions;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Npgsql;
using Shared.Api.Mvc;

namespace Shared.Api.ExceptionHandlers;

/// <summary>
/// The global exception handler. A <see cref="ResultException"/> thrown by <c>ThrowIfFailure()</c>
/// becomes a 400 <see cref="ValidationProblemDetails"/>; a unique-index violation the database
/// caught (two requests creating the same thing at once) becomes a 409; anything else is a 500 that
/// carries no exception text.
/// </summary>
public sealed class ResultExceptionHandler(
    ResultProblemDetailsFactory problemDetailsFactory,
    ILogger<ResultExceptionHandler> logger)
    : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        var problem = CreateProblem(httpContext, exception);
        var statusCode = problem.Status ?? StatusCodes.Status500InternalServerError;

        httpContext.Response.StatusCode = statusCode;
        await httpContext.Response.WriteAsJsonAsync(
            problem, problem.GetType(), (JsonSerializerOptions?)null, ProblemDetailsResult.ContentType, cancellationToken);
        return true;
    }

    private ProblemDetails CreateProblem(HttpContext httpContext, Exception exception)
    {
        if (exception is ResultException resultException)
        {
            return problemDetailsFactory.CreateValidationProblem(httpContext, resultException.ValidationMessages);
        }

        if (exception is DbUpdateConcurrencyException)
        {
            logger.LogWarning("A concurrent edit changed the same row on {Path}.", httpContext.Request.Path);
            return problemDetailsFactory.CreateProblem(httpContext, StatusCodes.Status409Conflict);
        }

        if (IsUniqueViolation(exception))
        {
            logger.LogWarning("A concurrent write violated a unique index on {Path}.", httpContext.Request.Path);
            return problemDetailsFactory.CreateProblem(httpContext, StatusCodes.Status409Conflict);
        }

        logger.LogError(exception, "Unhandled {ExceptionType} for {Method} {Path}.",
            exception.GetType().Name, httpContext.Request.Method, httpContext.Request.Path);
        return problemDetailsFactory.CreateProblem(httpContext, StatusCodes.Status500InternalServerError);
    }

    private static bool IsUniqueViolation(Exception exception) =>
        exception is DbUpdateException { InnerException: PostgresException { SqlState: PostgresErrorCodes.UniqueViolation } };
}
