using System.Globalization;
using System.Security.Claims;
using Brickhouse.Admin.Bff.Authentication;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.OpenIdConnect;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Protocols;
using Microsoft.IdentityModel.Protocols.OpenIdConnect;
using Yarp.ReverseProxy.Forwarder;

namespace Brickhouse.Admin.Bff.Tests.Infrastructure;

/// <summary>
/// The real BFF host in a non-Development environment (secure cookies over https://localhost) with
/// three seams: a static OIDC configuration instead of Keycloak's discovery document, a stub token
/// endpoint for refreshes, and a stub upstream instead of the Admin API.
/// </summary>
public sealed class BffFactory : WebApplicationFactory<Program>
{
    public const string SignInPath = "/test/signin";
    public const string AuthorizationEndpoint = "https://idp.test/realms/site/protocol/openid-connect/auth";
    public const string TokenEndpoint = "https://idp.test/realms/site/protocol/openid-connect/token";
    public const string EndSessionEndpoint = "https://idp.test/realms/site/protocol/openid-connect/logout";
    public const string AccessToken = "test-access-token";
    public const string RefreshToken = "test-refresh-token";
    public const string IdToken = "test-id-token";
    public const string ClientId = "site-admin";
    public const string WebsiteUrl = "https://www.site.test";

    public StubHttpHandler Upstream { get; } = new();
    public StubHttpHandler TokenEndpointHandler { get; } = new();

    public HttpClient CreateBrowser() => CreateClient(new WebApplicationFactoryClientOptions
    {
        AllowAutoRedirect = false,
        BaseAddress = new Uri("https://localhost"),
    });

    /// <summary>A browser with a session whose access token expires in <paramref name="expiresIn"/>.</summary>
    public async Task<HttpClient> CreateSignedInBrowserAsync(TimeSpan? expiresIn = null)
    {
        var browser = CreateBrowser();
        var seconds = (expiresIn ?? TimeSpan.FromMinutes(5)).TotalSeconds.ToString(CultureInfo.InvariantCulture);
        var response = await browser.GetAsync($"{SignInPath}?expiresIn={seconds}");
        response.EnsureSuccessStatusCode();
        return browser;
    }

    public OpenIdConnectOptions OidcOptions() =>
        Services.GetRequiredService<IOptionsMonitor<OpenIdConnectOptions>>().Get(OpenIdConnectDefaults.AuthenticationScheme);

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.UseSetting("Oidc:Authority", "https://idp.test/realms/site");
        builder.UseSetting("Oidc:ClientId", ClientId);
        builder.UseSetting("Oidc:ClientSecret", "test-secret");
        builder.UseSetting("Oidc:RequireHttpsMetadata", "false");
        builder.UseSetting("Bff:WebsiteUrl", WebsiteUrl);

        builder.ConfigureTestServices(services =>
        {
            services.PostConfigure<OpenIdConnectOptions>(OpenIdConnectDefaults.AuthenticationScheme, UseStaticConfiguration);
            services.AddHttpClient(SessionTokenRefresher.HttpClientName)
                .ConfigurePrimaryHttpMessageHandler(() => TokenEndpointHandler);
            services.Replace(ServiceDescriptor.Singleton<IForwarderHttpClientFactory>(new StubForwarderHttpClientFactory(Upstream)));
            services.AddSingleton<IStartupFilter, TestSignInStartupFilter>();
        });
    }

    private static void UseStaticConfiguration(OpenIdConnectOptions options)
    {
        var configuration = new OpenIdConnectConfiguration
        {
            Issuer = "https://idp.test/realms/site",
            AuthorizationEndpoint = AuthorizationEndpoint,
            TokenEndpoint = TokenEndpoint,
            EndSessionEndpoint = EndSessionEndpoint,
        };
        options.Configuration = configuration;
        options.ConfigurationManager = new StaticConfigurationManager<OpenIdConnectConfiguration>(configuration);
    }

    private sealed class StubForwarderHttpClientFactory(StubHttpHandler upstream) : IForwarderHttpClientFactory
    {
        public HttpMessageInvoker CreateClient(ForwarderHttpClientContext context) => new(upstream, disposeHandler: false);
    }

    /// <summary>
    /// Establishes a session the way the OIDC callback would, without Keycloak: the ID token's claims
    /// and the saved tokens, in the real session cookie.
    /// </summary>
    private sealed class TestSignInStartupFilter : IStartupFilter
    {
        public Action<IApplicationBuilder> Configure(Action<IApplicationBuilder> next) => app =>
        {
            app.Use(async (context, nextMiddleware) =>
            {
                if (context.Request.Path != SignInPath)
                {
                    await nextMiddleware(context);
                    return;
                }

                await SignInAsync(context);
            });
            next(app);
        };

        private static async Task SignInAsync(HttpContext context)
        {
            var expiresIn = double.Parse(context.Request.Query["expiresIn"]!, CultureInfo.InvariantCulture);
            var identity = new ClaimsIdentity(
                [
                    new Claim(BffClaimTypes.Name, "Ada Admin"),
                    new Claim(BffClaimTypes.Email, "ada@example.test"),
                    new Claim(BffClaimTypes.Roles, "content-editor"),
                    new Claim(BffClaimTypes.Roles, "content-admin"),
                ],
                "test",
                BffClaimTypes.Name,
                BffClaimTypes.Roles);
            var properties = new AuthenticationProperties();
            properties.StoreTokens(
            [
                new AuthenticationToken { Name = BffTokenNames.AccessToken, Value = AccessToken },
                new AuthenticationToken { Name = BffTokenNames.RefreshToken, Value = RefreshToken },
                new AuthenticationToken { Name = BffTokenNames.IdToken, Value = IdToken },
                new AuthenticationToken
                {
                    Name = BffTokenNames.ExpiresAt,
                    Value = DateTimeOffset.UtcNow.AddSeconds(expiresIn).ToString("o", CultureInfo.InvariantCulture),
                },
            ]);

            await context.SignInAsync(CookieAuthenticationDefaults.AuthenticationScheme, new ClaimsPrincipal(identity), properties);
        }
    }
}
