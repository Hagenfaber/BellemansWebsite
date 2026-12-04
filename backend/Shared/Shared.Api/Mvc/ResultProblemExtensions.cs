using JV.ResultUtilities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;

namespace Shared.Api.Mvc;

public static class ResultProblemExtensions
{
    /// <summary>
    /// Answers a failed <c>Result</c> with a specific status, such as a 404 for a not-found key or a
    /// 409 for a duplicate, before the catch-all <c>ThrowIfFailure()</c> turns the rest into a 400.
    /// </summary>
    public static ProblemDetailsResult ResultProblem(this ControllerBase controller, ResultType result, int statusCode)
    {
        var factory = controller.HttpContext.RequestServices.GetRequiredService<ResultProblemDetailsFactory>();
        return new ProblemDetailsResult(factory.CreateProblem(controller.HttpContext, statusCode, result.ValidationMessages));
    }
}
