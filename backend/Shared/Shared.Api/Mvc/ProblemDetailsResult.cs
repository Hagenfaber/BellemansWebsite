using System.Text.Json;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Shared.Api.Mvc;

/// <summary>
/// Writes a <see cref="ProblemDetails"/> as <c>application/problem+json</c>. Unlike an
/// <see cref="ObjectResult"/>, a controller's <c>[Produces("application/json")]</c> cannot rewrite
/// its content type, so a 404 or 409 from a controller has the same media type as the 400 the
/// exception handler writes.
/// </summary>
public sealed class ProblemDetailsResult(ProblemDetails problem) : ActionResult
{
    public const string ContentType = "application/problem+json";

    public ProblemDetails Problem { get; } = problem;

    public override Task ExecuteResultAsync(ActionContext context)
    {
        var response = context.HttpContext.Response;
        response.StatusCode = Problem.Status ?? StatusCodes.Status500InternalServerError;
        return response.WriteAsJsonAsync(Problem, Problem.GetType(), (JsonSerializerOptions?)null, ContentType);
    }
}
