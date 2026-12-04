using Brickhouse.Admin.Bff.Authentication;
using Brickhouse.Admin.Bff.Configuration;
using Brickhouse.Admin.Bff.Endpoints;
using Brickhouse.Admin.Bff.Proxy;
using Brickhouse.Admin.Bff.Security;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Shared.Api.HealthChecks;

// The admin SPA's backend-for-frontend: it owns the Keycloak sign-in, keeps the session in an
// HttpOnly cookie, and proxies /api/** to the Admin API with the session's access token.
var builder = WebApplication.CreateBuilder(args);

var bffOptions = builder.Configuration.GetSection(BffOptions.SectionName).Get<BffOptions>() ?? new BffOptions();
builder.Services.AddSingleton(bffOptions);
builder.Services.AddProblemDetails();

if (!string.IsNullOrWhiteSpace(bffOptions.DataProtectionKeysPath))
{
    builder.Services.AddDataProtection()
        .SetApplicationName("admin-bff")
        .PersistKeysToFileSystem(new DirectoryInfo(bffOptions.DataProtectionKeysPath));
}

builder.Services.AddBffAuthentication();
builder.Services.AddApiProxy(bffOptions);

// The Admin API is critical: without it this proxy has nothing to serve.
builder.Services.AddHealthChecks()
    .AddUrlGroup(
        new Uri(new Uri(bffOptions.AdminApiUrl), HealthEndpoints.Path),
        name: "admin-api",
        failureStatus: HealthStatus.Unhealthy,
        tags: [HealthEndpoints.CriticalTag]);

var app = builder.Build();

app.UseExceptionHandler();

// Outside Development the BFF serves the built admin SPA; in Development Vite serves it on 3001
// and proxies /api, /bff and the OIDC callbacks here.
if (!app.Environment.IsDevelopment())
{
    app.UseDefaultFiles();
    app.UseStaticFiles();
}

app.UseAuthentication();
app.UseAuthorization();

// Below UseAuthorization, so a request without a session is a 401 before it is a 403.
app.UseMiddleware<CsrfHeaderMiddleware>();

app.MapHealthEndpoint();
app.MapBffEndpoints();
app.MapReverseProxy();

if (!app.Environment.IsDevelopment())
{
    app.MapFallbackToFile("index.html").AllowAnonymous();
}

await app.RunAsync();

/// <summary>The seam <c>WebApplicationFactory&lt;Program&gt;</c> binds to in the BFF tests.</summary>
public partial class Program;
