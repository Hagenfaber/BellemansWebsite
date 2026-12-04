using Brickhouse.Domain.Site;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Shared.Api.Mvc;

namespace Brickhouse.Public.Api.Preview;

/// <summary>
/// Lets a request through only with a valid <c>X-Preview-Token</c> (issued by the Admin API, signed with
/// the shared <c>Preview:SigningKey</c>, not expired); anything else is a 401. Responses are never cached.
/// </summary>
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
public sealed class PreviewTokenRequiredAttribute : Attribute, IAuthorizationFilter
{
    public const string HeaderName = "X-Preview-Token";
    private const string NoStore = "no-store";

    public void OnAuthorization(AuthorizationFilterContext context)
    {
        var http = context.HttpContext;
        http.Response.Headers.CacheControl = NoStore;
        var tokens = http.RequestServices.GetRequiredService<PreviewTokens>();
        if (tokens.IsValid(http.Request.Headers[HeaderName].ToString()))
        {
            return;
        }

        context.Result = new ProblemDetailsResult(new ProblemDetails
        {
            Status = StatusCodes.Status401Unauthorized,
            Title = "Unauthorized",
            Detail = $"A valid {HeaderName} header is required.",
            Type = "https://tools.ietf.org/html/rfc9110#section-15.5.2",
        });
    }
}
