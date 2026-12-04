using System.Net;
using Microsoft.AspNetCore.HttpOverrides;
using IPNetwork = System.Net.IPNetwork;

namespace Brickhouse.Public.Api.ContactRequests;

/// <summary>
/// <c>ForwardedHeaders</c>: who may tell the API the visitor's address in <c>X-Forwarded-For</c>.
/// <c>KnownProxies</c> lists single addresses, <c>KnownNetworks</c> CIDR ranges such as
/// <c>10.200.6.0/23</c>.
/// </summary>
/// <remarks>
/// When either list is set, exactly those are trusted (loopback only when listed). When neither is
/// set, Development keeps ASP.NET Core's loopback default, because the website's dev server calls from
/// the same machine; every other environment trusts nobody, so a header from outside cannot pick its
/// own rate-limit bucket. Behind the website container, production must list its address or network,
/// or every visitor shares the website server's bucket.
/// </remarks>
public sealed class TrustedProxyOptions
{
    public const string SectionName = "ForwardedHeaders";

    public List<string> KnownProxies { get; set; } = [];

    public List<string> KnownNetworks { get; set; } = [];

    public bool IsConfigured => KnownProxies.Count > 0 || KnownNetworks.Count > 0;

    /// <summary>The entries that are not an IP address or a CIDR range, named by their setting.</summary>
    public IReadOnlyList<string> InvalidEntries() =>
    [
        .. KnownProxies.Where(entry => !IPAddress.TryParse(entry.Trim(), out _))
            .Select(entry => $"{SectionName}:{nameof(KnownProxies)} '{entry}' is not an IP address"),
        .. KnownNetworks.Where(entry => !IPNetwork.TryParse(entry.Trim(), out _))
            .Select(entry => $"{SectionName}:{nameof(KnownNetworks)} '{entry}' is not a CIDR range such as 10.0.0.0/8"),
    ];

    /// <summary>Trusts <c>X-Forwarded-For</c> from the configured proxies and networks only (see remarks).</summary>
    public void ApplyTo(ForwardedHeadersOptions options, bool isDevelopment)
    {
        options.ForwardedHeaders = ForwardedHeaders.XForwardedFor;
        if (!IsConfigured && isDevelopment)
        {
            return;
        }

        options.KnownProxies.Clear();
        options.KnownIPNetworks.Clear();
        foreach (var proxy in KnownProxies)
        {
            options.KnownProxies.Add(IPAddress.Parse(proxy.Trim()));
        }

        foreach (var network in KnownNetworks)
        {
            options.KnownIPNetworks.Add(IPNetwork.Parse(network.Trim()));
        }
    }
}
