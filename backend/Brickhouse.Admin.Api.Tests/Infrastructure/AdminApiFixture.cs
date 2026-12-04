using Brickhouse.Testing;
using Microsoft.Extensions.DependencyInjection;

namespace Brickhouse.Admin.Api.Tests.Infrastructure;

/// <summary>
/// One Admin API host per test class, over a database of its own seeded from the test site. Tests in a
/// class share it, so each one works on its own pages, media and redirects (or restores what it changed).
/// </summary>
public class AdminApiFixture : IAsyncLifetime
{
    private AdminApiFactory? _factory;

    public string ConnectionString { get; private set; } = string.Empty;

    public AdminApiFactory Factory => _factory ?? throw new InvalidOperationException("The fixture is not initialised.");

    public InMemoryMediaStorage Storage => Factory.Storage;

    protected virtual string Environment => "Testing";

    public HttpClient CreateClient(TestUser? user) => Factory.CreateClientAs(user);

    public async Task InitializeAsync()
    {
        ConnectionString = await SharedPostgres.CreateDatabaseAsync();
        _factory = new AdminApiFactory(ConnectionString, Environment, ConfigureServices);

        // Starting the host runs the startup migration and seeding.
        _ = _factory.Server;
    }

    public async Task DisposeAsync()
    {
        if (_factory is not null)
        {
            await _factory.DisposeAsync();
        }
    }

    /// <summary>Override to swap services for one fixture, such as a fake machine translator.</summary>
    protected virtual void ConfigureServices(IServiceCollection services)
    {
    }
}

/// <summary>The same host in the Development environment, which publishes the OpenAPI document.</summary>
public sealed class DevelopmentAdminApiFixture : AdminApiFixture
{
    protected override string Environment => "Development";
}
