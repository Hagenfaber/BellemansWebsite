using System.Net;
using System.Net.Sockets;
using AwesomeAssertions;
using Brickhouse.Public.Api.ContactRequests;
using Microsoft.AspNetCore.Builder;
using Npgsql;

namespace Brickhouse.Public.Api.Tests.ContactRequests;

/// <summary>The intake's decisions without a host: whom to trust, how clients are keyed, what counts as a database outage.</summary>
public class ContactIntakeUnitTests
{
    [Fact]
    public void ApplyTo_NothingConfiguredInDevelopment_KeepsTheLoopbackDefaults()
    {
        var options = new ForwardedHeadersOptions();

        new TrustedProxyOptions().ApplyTo(options, isDevelopment: true);

        options.KnownProxies.Should().Contain(IPAddress.IPv6Loopback);
        options.KnownIPNetworks.Should().NotBeEmpty();
    }

    [Fact]
    public void ApplyTo_NothingConfiguredOutsideDevelopment_TrustsNobody()
    {
        var options = new ForwardedHeadersOptions();

        new TrustedProxyOptions().ApplyTo(options, isDevelopment: false);

        options.KnownProxies.Should().BeEmpty();
        options.KnownIPNetworks.Should().BeEmpty();
        options.ForwardedHeaders.Should().Be(Microsoft.AspNetCore.HttpOverrides.ForwardedHeaders.XForwardedFor);
    }

    [Fact]
    public void ApplyTo_Configured_TrustsExactlyTheListedProxiesAndNetworks()
    {
        var options = new ForwardedHeadersOptions();
        var trusted = new TrustedProxyOptions { KnownProxies = [" 10.0.0.5 "], KnownNetworks = ["10.200.6.0/23"] };

        trusted.ApplyTo(options, isDevelopment: true);

        options.KnownProxies.Should().Equal(IPAddress.Parse("10.0.0.5"));
        options.KnownIPNetworks.Should().Equal(System.Net.IPNetwork.Parse("10.200.6.0/23"));
    }

    [Fact]
    public void Validator_InvalidEntries_FailNamingEachEntry()
    {
        var trusted = new TrustedProxyOptions { KnownProxies = ["proxy.local"], KnownNetworks = ["10.200.6.0", "10.0.0.0/8"] };

        var result = new TrustedProxyOptionsValidator().Validate(null, trusted);

        result.Failed.Should().BeTrue();
        result.Failures.Should().Equal(
            "ForwardedHeaders:KnownProxies 'proxy.local' is not an IP address",
            "ForwardedHeaders:KnownNetworks '10.200.6.0' is not a CIDR range such as 10.0.0.0/8");
        new TrustedProxyOptionsValidator().Validate(null, new TrustedProxyOptions()).Succeeded.Should().BeTrue();
    }

    [Theory]
    [InlineData("203.0.113.7", "203.0.113.7")]
    [InlineData("::ffff:203.0.113.7", "203.0.113.7")]
    [InlineData("2001:db8:1:2:aaaa:bbbb:cccc:dddd", "2001:db8:1:2::/64")]
    [InlineData("2001:db8:1:2::1", "2001:db8:1:2::/64")]
    public void ClientKey_KeysIPv4ByAddressAndIPv6ByItsSubscriberPrefix(string address, string expected)
    {
        ContactRateLimiting.ClientKey(IPAddress.Parse(address)).Should().Be(expected);
    }

    [Fact]
    public void ClientKey_NoAddress_IsOneSharedKey()
    {
        ContactRateLimiting.ClientKey(null).Should().Be("unknown");
    }

    [Fact]
    public void IsDatabaseUnavailable_ConnectionFailuresAndTimeoutsOnly()
    {
        var refused = new NpgsqlException("Failed to connect", new SocketException((int)SocketError.ConnectionRefused));

        DatabaseUnavailableExceptionHandler.IsDatabaseUnavailable(refused).Should().BeTrue();
        DatabaseUnavailableExceptionHandler.IsDatabaseUnavailable(new InvalidOperationException("wrapped", new TimeoutException())).Should().BeTrue();
        DatabaseUnavailableExceptionHandler.IsDatabaseUnavailable(new NpgsqlException("syntax")).Should().BeFalse();
        DatabaseUnavailableExceptionHandler.IsDatabaseUnavailable(new InvalidOperationException("bug")).Should().BeFalse();
    }

    [Fact]
    public void RateLimitOptions_DefaultToFivePerTenMinutes()
    {
        var options = new ContactRateLimitOptions();

        options.PermitLimit.Should().Be(5);
        options.Window.Should().Be(TimeSpan.FromMinutes(10));
        options.IsValid.Should().BeTrue();
        new ContactRateLimitOptions { PermitLimit = 0 }.IsValid.Should().BeFalse();
    }
}
