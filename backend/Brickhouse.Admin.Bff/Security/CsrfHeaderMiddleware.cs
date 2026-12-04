using Brickhouse.Admin.Bff.Proxy;

namespace Brickhouse.Admin.Bff.Security;

/// <summary>
/// Refuses an unsafe <c>/api</c> request (POST, PUT, PATCH, DELETE) without <c>X-CSRF: 1</c> with a
/// 403. A cross-site form cannot set a custom header, and a cross-site script cannot send one
/// without a CORS preflight this host never grants, so the header proves the SPA sent the request.
/// Runs after authorization: a request without a session is a 401 first.
/// </summary>
public sealed class CsrfHeaderMiddleware(RequestDelegate next)
{
    public const string HeaderName = "X-CSRF";
    public const string HeaderValue = "1";

    public async Task InvokeAsync(HttpContext context)
    {
        if (!RequiresHeader(context.Request) || HasHeader(context.Request))
        {
            await next(context);
            return;
        }

        await Results.Problem(
                statusCode: StatusCodes.Status403Forbidden,
                detail: $"Unsafe API requests must carry the {HeaderName}: {HeaderValue} header.")
            .ExecuteAsync(context);
    }

    private static bool RequiresHeader(HttpRequest request) =>
        request.Path.StartsWithSegments(ApiProxy.PathPrefix) && !IsSafeMethod(request.Method);

    private static bool IsSafeMethod(string method) =>
        HttpMethods.IsGet(method) || HttpMethods.IsHead(method) || HttpMethods.IsOptions(method) || HttpMethods.IsTrace(method);

    private static bool HasHeader(HttpRequest request) =>
        request.Headers.TryGetValue(HeaderName, out var value) && value == HeaderValue;
}
