namespace Brickhouse.Public.Api.ContactRequests;

/// <summary>
/// Marks an endpoint whose every answer carries <c>Cache-Control: no-store</c>: its success, its
/// validation errors, the rate limiter's 429 and the exception handler's 503 alike.
/// <c>UseContactRequestIntake</c> sets the header just before the response starts.
/// </summary>
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method, Inherited = true, AllowMultiple = false)]
public sealed class NoStoreAttribute : Attribute
{
    public const string CacheControl = "no-store";

    /// <summary>Registers the header for a request to a marked endpoint; any other request passes untouched.</summary>
    public static Task MarkAsync(HttpContext context, RequestDelegate next)
    {
        if (context.GetEndpoint()?.Metadata.GetMetadata<NoStoreAttribute>() is not null)
        {
            context.Response.OnStarting(SetHeader, context.Response);
        }

        return next(context);
    }

    private static Task SetHeader(object state)
    {
        ((HttpResponse)state).Headers.CacheControl = CacheControl;
        return Task.CompletedTask;
    }
}
