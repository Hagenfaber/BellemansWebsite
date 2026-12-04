using Brickhouse.Admin.Bff.Configuration;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.OpenIdConnect;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.IdentityModel.Protocols.OpenIdConnect;

namespace Brickhouse.Admin.Bff.Authentication;

/// <summary>
/// The session: an HttpOnly cookie holding the user's claims and tokens, established through the
/// OpenID Connect authorization-code flow with PKCE against the site's confidential
/// client (<c>Oidc:ClientId</c>). The browser never sees a token.
/// </summary>
/// <remarks>
/// Both handlers are configured from the options system rather than from values read here, so the
/// configuration and environment that count are the host's final ones.
/// </remarks>
public static class BffAuthenticationInstaller
{
    public const string SessionCookieName = "admin_session";

    private static readonly TimeSpan SessionLifetime = TimeSpan.FromHours(10);

    public static IServiceCollection AddBffAuthentication(this IServiceCollection services)
    {
        services.TryAddSingleton(TimeProvider.System);
        services.AddHttpClient(SessionTokenRefresher.HttpClientName);
        services.AddSingleton<SessionTokenRefresher>();

        services.AddAuthentication(options =>
            {
                // A missing session is a 401 (the SPA decides to call /bff/login), never a redirect.
                options.DefaultScheme = CookieAuthenticationDefaults.AuthenticationScheme;
                options.DefaultChallengeScheme = CookieAuthenticationDefaults.AuthenticationScheme;
            })
            .AddCookie()
            .AddOpenIdConnect();

        services.AddOptions<CookieAuthenticationOptions>(CookieAuthenticationDefaults.AuthenticationScheme)
            .Configure<IHostEnvironment, SessionTokenRefresher>((options, environment, refresher) =>
                ConfigureCookie(options, SecurePolicyFor(environment), refresher));

        services.AddOptions<OpenIdConnectOptions>(OpenIdConnectDefaults.AuthenticationScheme)
            .Configure<IConfiguration, IHostEnvironment>((options, configuration, environment) =>
                ConfigureOpenIdConnect(options, ReadSettings(configuration), SecurePolicyFor(environment)));

        services.AddAuthorization(BffPolicies.Configure);
        return services;
    }

    /// <summary>Secure cookies everywhere but a developer's own plain-HTTP host.</summary>
    private static CookieSecurePolicy SecurePolicyFor(IHostEnvironment environment) =>
        environment.IsDevelopment() ? CookieSecurePolicy.SameAsRequest : CookieSecurePolicy.Always;

    private static OidcSettings ReadSettings(IConfiguration configuration) =>
        configuration.GetSection(OidcSettings.SectionName).Get<OidcSettings>() ?? new OidcSettings();

    private static void ConfigureCookie(
        CookieAuthenticationOptions options, CookieSecurePolicy securePolicy, SessionTokenRefresher refresher)
    {
        options.Cookie.Name = SessionCookieName;
        options.Cookie.HttpOnly = true;
        options.Cookie.SameSite = SameSiteMode.Lax;
        options.Cookie.SecurePolicy = securePolicy;
        options.ExpireTimeSpan = SessionLifetime;
        options.SlidingExpiration = true;
        options.Events.OnValidatePrincipal = refresher.ValidateAsync;
        options.Events.OnRedirectToLogin = context => WriteStatus(context.Response, StatusCodes.Status401Unauthorized);
        options.Events.OnRedirectToAccessDenied = context => WriteStatus(context.Response, StatusCodes.Status403Forbidden);
    }

    private static void ConfigureOpenIdConnect(
        OpenIdConnectOptions options, OidcSettings oidc, CookieSecurePolicy securePolicy)
    {
        options.SignInScheme = CookieAuthenticationDefaults.AuthenticationScheme;
        options.Authority = oidc.Authority;
        if (!string.IsNullOrWhiteSpace(oidc.MetadataAddress))
        {
            options.MetadataAddress = oidc.MetadataAddress;
        }

        options.RequireHttpsMetadata = oidc.RequireHttpsMetadata;
        options.ClientId = oidc.ClientId;
        options.ClientSecret = oidc.ClientSecret;
        options.ResponseType = OpenIdConnectResponseType.Code;
        options.UsePkce = true;
        options.SaveTokens = true;
        options.MapInboundClaims = false;
        options.GetClaimsFromUserInfoEndpoint = false;
        options.SignedOutRedirectUri = "/";
        options.TokenValidationParameters.NameClaimType = BffClaimTypes.Name;
        options.TokenValidationParameters.RoleClaimType = BffClaimTypes.Roles;

        options.Scope.Clear();
        foreach (var scope in oidc.Scopes)
        {
            options.Scope.Add(scope);
        }

        // The callback is a top-level GET, so the SameSite=Lax correlation and nonce cookies travel
        // with it; a form_post callback is a cross-site POST that Lax cookies do not survive.
        options.ResponseMode = OpenIdConnectResponseMode.Query;
        options.CorrelationCookie.SameSite = SameSiteMode.Lax;
        options.CorrelationCookie.SecurePolicy = securePolicy;
        options.NonceCookie.SameSite = SameSiteMode.Lax;
        options.NonceCookie.SecurePolicy = securePolicy;
    }

    private static Task WriteStatus(HttpResponse response, int statusCode)
    {
        response.StatusCode = statusCode;
        return Task.CompletedTask;
    }
}
