using System.Net.Http.Headers;
using Brickhouse.Admin.Bff.Authentication;
using Brickhouse.Admin.Bff.Configuration;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.Net.Http.Headers;
using Yarp.ReverseProxy.Configuration;
using Yarp.ReverseProxy.Transforms;

namespace Brickhouse.Admin.Bff.Proxy;

/// <summary>
/// Proxies <c>/api/**</c> to the Admin API with YARP. Only a signed-in session gets through, and the
/// proxied request carries the session's access token as a bearer token instead of the cookie.
/// </summary>
public static class ApiProxy
{
    public const string PathPrefix = "/api";

    private const string RouteId = "admin-api";
    private const string ClusterId = "admin-api";
    private const string BearerScheme = "Bearer";

    public static IServiceCollection AddApiProxy(this IServiceCollection services, BffOptions options)
    {
        services.AddReverseProxy()
            .LoadFromMemory([CreateRoute()], [CreateCluster(options.AdminApiUrl)])
            .AddTransforms(context =>
            {
                context.AddRequestHeaderRemove(HeaderNames.Cookie);
                context.AddRequestTransform(AttachAccessTokenAsync);
            });
        return services;
    }

    private static RouteConfig CreateRoute() => new()
    {
        RouteId = RouteId,
        ClusterId = ClusterId,
        AuthorizationPolicy = BffPolicies.Session,
        Match = new RouteMatch { Path = $"{PathPrefix}/{{**catch-all}}" },
    };

    private static ClusterConfig CreateCluster(string adminApiUrl) => new()
    {
        ClusterId = ClusterId,
        Destinations = new Dictionary<string, DestinationConfig>
        {
            [ClusterId] = new() { Address = adminApiUrl },
        },
    };

    /// <summary>Replaces whatever Authorization header the browser sent with the session's access token.</summary>
    private static async ValueTask AttachAccessTokenAsync(RequestTransformContext context)
    {
        context.ProxyRequest.Headers.Authorization = null;
        var accessToken = await context.HttpContext.GetTokenAsync(
            CookieAuthenticationDefaults.AuthenticationScheme, BffTokenNames.AccessToken);
        if (!string.IsNullOrEmpty(accessToken))
        {
            context.ProxyRequest.Headers.Authorization = new AuthenticationHeaderValue(BearerScheme, accessToken);
        }
    }
}
