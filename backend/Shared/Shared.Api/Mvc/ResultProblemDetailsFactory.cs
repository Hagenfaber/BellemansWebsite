using JV.ResultUtilities.ValidationMessage;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Infrastructure;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Shared.Api.Translations;

namespace Shared.Api.Mvc;

/// <summary>
/// Builds RFC 7807 problem details from failed <c>Result</c> messages through MVC's own
/// <see cref="ProblemDetailsFactory"/>, so a domain failure has the same <c>type</c>, <c>title</c>
/// and <c>traceId</c> as the 400s model binding produces.
/// </summary>
/// <remarks>
/// Validation errors are keyed by the key definition's field name (camelCase, like the request
/// DTO), or by the empty string for a failure that belongs to no single field, the ASP.NET Core
/// convention for model-level errors. The translation keys travel in <see cref="ValidationKeysExtension"/>.
/// </remarks>
public sealed class ResultProblemDetailsFactory(ProblemDetailsFactory problemDetailsFactory, ITranslator translator)
{
    public const string ValidationKeysExtension = "validationKeys";

    public ValidationProblemDetails CreateValidationProblem(
        HttpContext httpContext, IEnumerable<ValidationMessage> messages)
    {
        var list = messages.ToList();
        var modelState = new ModelStateDictionary();
        foreach (var message in list)
        {
            modelState.AddModelError(message.KeyDefinition.FieldName ?? string.Empty, translator.Translate(message));
        }

        var problem = problemDetailsFactory.CreateValidationProblemDetails(
            httpContext, modelState, StatusCodes.Status400BadRequest, detail: Describe(list));
        problem.Extensions[ValidationKeysExtension] = KeysOf(list);
        return problem;
    }

    public ProblemDetails CreateProblem(HttpContext httpContext, int statusCode, IEnumerable<ValidationMessage> messages)
    {
        var list = messages.ToList();
        var problem = problemDetailsFactory.CreateProblemDetails(httpContext, statusCode, detail: Describe(list));
        problem.Extensions[ValidationKeysExtension] = KeysOf(list);
        return problem;
    }

    /// <summary>A problem that carries no exception text, which can hold a query or a connection string.</summary>
    public ProblemDetails CreateProblem(HttpContext httpContext, int statusCode) =>
        problemDetailsFactory.CreateProblemDetails(httpContext, statusCode);

    private string Describe(IEnumerable<ValidationMessage> messages) =>
        string.Join("; ", messages.Select(translator.Translate));

    private static string[] KeysOf(IEnumerable<ValidationMessage> messages) =>
        [.. messages.Select(message => message.TranslationKey).Distinct(StringComparer.Ordinal)];
}
