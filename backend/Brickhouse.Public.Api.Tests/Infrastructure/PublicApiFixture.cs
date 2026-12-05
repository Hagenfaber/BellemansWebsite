using System.Net.Http.Json;
using System.Text.Json;
using Brickhouse.Domain.Site;
using Brickhouse.Testing;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Options;

namespace Brickhouse.Public.Api.Tests.Infrastructure;

/// <summary>
/// The real Public API host over a database of its own, migrated and seeded from the test site by the
/// production initializer before the host starts: the Public API itself never seeds.
/// </summary>
public class PublicApiFixture : IAsyncLifetime
{
    private WebApplicationFactory<Program>? _factory;

    public string ConnectionString { get; private set; } = string.Empty;

    public WebApplicationFactory<Program> Factory => _factory ?? throw new InvalidOperationException("The fixture is not initialised.");

    /// <summary>Development validates every registration when the host is built (ValidateOnBuild).</summary>
    protected virtual string Environment => "Testing";

    /// <summary>The seed bundle the database starts from.</summary>
    protected virtual string SeedPath => TestSite.SeedPath;

    public HttpClient CreateClient() => Factory.CreateClient();

    public async Task<JsonElement> GetJsonAsync(string path) => await CreateClient().GetFromJsonAsync<JsonElement>(path);

    /// <summary>A valid preview token, issued with the shared test signing key.</summary>
    public string IssuePreviewToken() =>
        new PreviewTokens(Options.Create(new PreviewOptions { SigningKey = TestSite.PreviewSigningKey }), TimeProvider.System)
            .Issue("test-editor").Token;

    public async Task InitializeAsync()
    {
        ConnectionString = await SharedPostgres.CreateDatabaseAsync();
        await DatabaseRunner.MigrateAndSeedAsync(ConnectionString, SeedPath, TestSite.ContentModel, new InMemoryMediaStorage());

        _factory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment(Environment);
            builder.UseSetting("ConnectionStrings:Brickhouse", ConnectionString);
            builder.UseSetting("Media:PublicBaseUrl", DatabaseRunner.MediaPublicBaseUrl);
            builder.UseSetting("Preview:SigningKey", TestSite.PreviewSigningKey);
            builder.ConfigureTestServices(services => services.Replace(ServiceDescriptor.Singleton(TestSite.ContentModel)));
        });
    }

    public async Task DisposeAsync()
    {
        if (_factory is not null)
        {
            await _factory.DisposeAsync();
        }
    }
}
