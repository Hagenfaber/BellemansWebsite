using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Shared.Api.Middlewares;

namespace Shared.Api.HealthChecks;

public static class HealthEndpoints
{
    public const string Path = "/health";

    /// <summary>Tag for a dependency the service cannot work without; its failure answers 503.</summary>
    public const string CriticalTag = "critical";

    /// <summary>
    /// Maps the anonymous health endpoint: 200 for Healthy and Degraded, 503 for Unhealthy, which is
    /// what a compose <c>service_healthy</c> gate and the Dockerfile HEALTHCHECK act on.
    /// </summary>
    public static IEndpointConventionBuilder MapHealthEndpoint(this IEndpointRouteBuilder endpoints) =>
        endpoints.MapHealthChecks(Path, CreateOptions())
            .AllowAnonymous()
            .WithMetadata(new SkipTransactionAttribute());

    private static HealthCheckOptions CreateOptions() => new()
    {
        ResponseWriter = WriteAsync,
        ResultStatusCodes =
        {
            [HealthStatus.Healthy] = StatusCodes.Status200OK,
            [HealthStatus.Degraded] = StatusCodes.Status200OK,
            [HealthStatus.Unhealthy] = StatusCodes.Status503ServiceUnavailable,
        },
    };

    private static Task WriteAsync(HttpContext context, HealthReport report) =>
        context.Response.WriteAsJsonAsync(HealthCheckReport.From(report));
}
