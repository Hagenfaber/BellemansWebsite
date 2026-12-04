using System.Net;
using Brickhouse.Database;
using Brickhouse.Public.Api.Tests.Infrastructure;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;

namespace Brickhouse.Public.Api.Tests.ContactRequests;

/// <summary>
/// The Public API with <see cref="WebsiteServer"/> as its one trusted proxy, and a test hook that sets the
/// connection's remote address, which the test server otherwise leaves empty. Also a second host whose
/// database cannot be reached. The derived hosts are disposed with the fixture's factory.
/// </summary>
public sealed class ContactIntakeFixture : PublicApiFixture
{
    /// <summary>The website server's address: the only one whose <c>X-Forwarded-For</c> is believed.</summary>
    public const string WebsiteServer = "10.0.0.1";

    /// <summary>A port nothing listens on, so every connection is refused at once.</summary>
    private const string UnreachableDatabase = "Host=127.0.0.1;Port=1;Database=none;Username=none;Password=none;Timeout=3";

    private static int _clientCount;
    private WebApplicationFactory<Program>? _intake;
    private WebApplicationFactory<Program>? _databaseDown;

    private WebApplicationFactory<Program> Intake => _intake ??= Factory.WithWebHostBuilder(builder =>
    {
        builder.UseSetting("ForwardedHeaders:KnownProxies:0", WebsiteServer);
        builder.ConfigureTestServices(services => services.AddSingleton<IStartupFilter, RemoteAddressStartupFilter>());
    });

    private WebApplicationFactory<Program> DatabaseDown => _databaseDown ??= Factory.WithWebHostBuilder(builder =>
        builder.UseSetting($"ConnectionStrings:{DatabaseInstaller.ConnectionStringName}", UnreachableDatabase));

    /// <summary>An address no other test uses, so each test has rate-limit buckets of its own.</summary>
    public static string NewClientAddress() => $"198.51.100.{Interlocked.Increment(ref _clientCount)}";

    /// <summary>A client connecting from <paramref name="remoteAddress"/>, optionally naming a visitor in <c>X-Forwarded-For</c>.</summary>
    public HttpClient CreateClientFrom(string remoteAddress, string? forwardedFor = null)
    {
        var client = Intake.CreateClient();
        client.DefaultRequestHeaders.Add(RemoteAddressStartupFilter.Header, remoteAddress);
        if (forwardedFor is not null)
        {
            client.DefaultRequestHeaders.Add("X-Forwarded-For", forwardedFor);
        }

        return client;
    }

    public HttpClient CreateClientWithoutDatabase() => DatabaseDown.CreateClient();

    /// <summary>Sets the remote address from a test header before anything else runs.</summary>
    private sealed class RemoteAddressStartupFilter : IStartupFilter
    {
        public const string Header = "X-Test-Remote-Address";

        public Action<IApplicationBuilder> Configure(Action<IApplicationBuilder> next) => app =>
        {
            app.Use((context, nextMiddleware) =>
            {
                if (context.Request.Headers.TryGetValue(Header, out var address))
                {
                    context.Connection.RemoteIpAddress = IPAddress.Parse(address.ToString());
                }

                return nextMiddleware(context);
            });
            next(app);
        };
    }
}
