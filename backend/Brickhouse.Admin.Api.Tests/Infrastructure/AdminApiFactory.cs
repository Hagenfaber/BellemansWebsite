using Brickhouse.Domain.ContentModel;
using Brickhouse.Domain.Media;
using Brickhouse.Testing;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace Brickhouse.Admin.Api.Tests.Infrastructure;

/// <summary>
/// The real Admin API host over its own Postgres database, migrated and seeded at startup from the test
/// site, with an in-memory media store, the test section library, and the JWT bearer scheme replaced by
/// <see cref="TestAuthHandler"/>. <paramref name="configureServices"/> swaps further services for one fixture.
/// </summary>
public sealed class AdminApiFactory(
    string connectionString, string environment, Action<IServiceCollection>? configureServices = null)
    : WebApplicationFactory<Program>
{
    public const string TestAuthority = "http://keycloak.test/realms/site";
    public const string TestAudience = "site-admin-api";

    public InMemoryMediaStorage Storage { get; } = new();

    public HttpClient CreateClientAs(TestUser? user)
    {
        var client = CreateClient();
        if (user is null)
        {
            return client;
        }

        client.DefaultRequestHeaders.Add(TestAuthHandler.UserHeader, user.Name);
        client.DefaultRequestHeaders.Add(TestAuthHandler.RolesHeader, string.Join(',', user.Roles));
        return client;
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment(environment);
        builder.UseSetting("ConnectionStrings:Brickhouse", connectionString);
        builder.UseSetting("Database:MigrateOnStartup", "true");
        builder.UseSetting("Site:SeedPath", TestSite.SeedPath);
        builder.UseSetting("Authentication:Authority", TestAuthority);
        builder.UseSetting("Authentication:Audience", TestAudience);
        builder.UseSetting("Authentication:RequireHttpsMetadata", "false");
        builder.UseSetting("Media:PublicBaseUrl", DatabaseRunner.MediaPublicBaseUrl);
        builder.UseSetting("Media:Storage:EnsureBucket", "false");
        builder.UseSetting("Media:Storage:ServiceUrl", "http://storage.test");
        builder.UseSetting("Media:Storage:Bucket", "test-media");
        builder.UseSetting("Media:Storage:AccessKey", "test");
        builder.UseSetting("Media:Storage:SecretKey", "test-secret");
        builder.UseSetting("Preview:SigningKey", TestSite.PreviewSigningKey);
        builder.UseSetting("ContactRequests:Sender", "Log");

        builder.ConfigureTestServices(services =>
        {
            services.Replace(ServiceDescriptor.Singleton<IMediaStorage>(Storage));
            services.Replace(ServiceDescriptor.Singleton(TestSite.ContentModel));
            services.AddAuthentication()
                .AddScheme<AuthenticationSchemeOptions, TestAuthHandler>(TestAuthHandler.SchemeName, _ => { });
            services.PostConfigure<AuthenticationOptions>(options =>
            {
                options.DefaultScheme = TestAuthHandler.SchemeName;
                options.DefaultAuthenticateScheme = TestAuthHandler.SchemeName;
                options.DefaultChallengeScheme = TestAuthHandler.SchemeName;
                options.DefaultForbidScheme = TestAuthHandler.SchemeName;
            });
            configureServices?.Invoke(services);
        });
    }
}
