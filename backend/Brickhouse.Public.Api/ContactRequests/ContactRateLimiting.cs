using System.Globalization;
using System.Net;
using System.Net.Sockets;
using System.Text.Json;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Extensions.Options;
using Shared.Api.Mvc;

namespace Brickhouse.Public.Api.ContactRequests;

/// <summary>
/// At most <see cref="ContactRateLimitOptions.PermitLimit"/> contact requests per client and fixed window.
/// The client is the connection's remote address, which <c>UseForwardedHeaders</c> has replaced with the
/// visitor's address when the website server is a trusted proxy. An IPv6 client is limited per /64,
/// the block one subscriber gets, so it cannot rotate addresses to get round the limit.
/// </summary>
public static class ContactRateLimiting
{
    public const string PolicyName = "contact-requests";

    private const string UnknownClient = "unknown";
    private const int SubscriberPrefixBytes = 8;

    public static void Configure(RateLimiterOptions options)
    {
        options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
        options.OnRejected = RejectAsync;
        options.AddPolicy(PolicyName, Partition);
    }

    /// <summary>The partition key of a client address: IPv4 as is, IPv6 by its /64 prefix.</summary>
    public static string ClientKey(IPAddress? address)
    {
        if (address is null)
        {
            return UnknownClient;
        }

        if (address.IsIPv4MappedToIPv6)
        {
            return address.MapToIPv4().ToString();
        }

        if (address.AddressFamily != AddressFamily.InterNetworkV6)
        {
            return address.ToString();
        }

        var bytes = address.GetAddressBytes();
        Array.Clear(bytes, SubscriberPrefixBytes, bytes.Length - SubscriberPrefixBytes);
        return $"{new IPAddress(bytes)}/64";
    }

    private static RateLimitPartition<string> Partition(HttpContext context)
    {
        var settings = context.RequestServices.GetRequiredService<IOptions<ContactRateLimitOptions>>().Value;
        return RateLimitPartition.GetFixedWindowLimiter(
            ClientKey(context.Connection.RemoteIpAddress),
            _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = settings.PermitLimit,
                Window = settings.Window,
                QueueLimit = 0,
            });
    }

    private static async ValueTask RejectAsync(OnRejectedContext context, CancellationToken cancellationToken)
    {
        var httpContext = context.HttpContext;
        if (context.Lease.TryGetMetadata(MetadataName.RetryAfter, out var retryAfter))
        {
            httpContext.Response.Headers.RetryAfter =
                ((int)Math.Ceiling(retryAfter.TotalSeconds)).ToString(CultureInfo.InvariantCulture);
        }

        httpContext.RequestServices.GetRequiredService<ILoggerFactory>()
            .CreateLogger(typeof(ContactRateLimiting))
            .LogInformation("A contact request was refused: the client exceeded the rate limit.");

        var problem = httpContext.RequestServices.GetRequiredService<ResultProblemDetailsFactory>()
            .CreateProblem(httpContext, StatusCodes.Status429TooManyRequests);
        await httpContext.Response.WriteAsJsonAsync(
            problem, problem.GetType(), (JsonSerializerOptions?)null, ProblemDetailsResult.ContentType, cancellationToken);
    }
}
