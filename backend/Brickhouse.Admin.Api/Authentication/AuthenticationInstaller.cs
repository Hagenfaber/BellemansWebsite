using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;

namespace Brickhouse.Admin.Api.Authentication;

/// <summary>
/// JWT bearer validation of Keycloak access tokens for the configured audience (<c>Authentication:Audience</c>, such as <c>&lt;site&gt;-admin-api</c>). The
/// Admin BFF attaches the token; this API never sees a cookie.
/// </summary>
public static class AuthenticationInstaller
{
    private static readonly TimeSpan ClockSkew = TimeSpan.FromSeconds(30);

    public static IServiceCollection AddAdminAuthentication(this IServiceCollection services, IConfiguration configuration)
    {
        var settings = configuration.GetSection(AuthenticationSettings.SectionName).Get<AuthenticationSettings>()
            ?? new AuthenticationSettings();

        services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(options => Configure(options, settings));
        services.AddAuthorization(AdminPolicies.Configure);
        return services;
    }

    private static void Configure(JwtBearerOptions options, AuthenticationSettings settings)
    {
        options.Authority = settings.Authority;
        options.Audience = settings.Audience;
        options.RequireHttpsMetadata = settings.RequireHttpsMetadata;
        options.MapInboundClaims = false;
        if (!string.IsNullOrWhiteSpace(settings.MetadataAddress))
        {
            options.MetadataAddress = settings.MetadataAddress;
        }

        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidIssuer = settings.Authority,
            ValidAudience = settings.Audience,
            NameClaimType = AdminClaimTypes.Name,
            RoleClaimType = AdminClaimTypes.Roles,
            ClockSkew = ClockSkew,
        };
    }
}
