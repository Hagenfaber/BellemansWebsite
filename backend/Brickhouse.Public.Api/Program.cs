using System.Text.Json;
using System.Text.Json.Serialization;
using Brickhouse.Database;
using Brickhouse.Domain;
using Brickhouse.Domain.Contact;
using Brickhouse.Public.Api.Caching;
using Brickhouse.Public.Api.ContactRequests;
using Brickhouse.Public.Api.Controllers.Site;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Shared.Api.HealthChecks;
using Shared.Api.Middlewares;
using Shared.Api.Mvc;

// The anonymous content API the website's server calls: the published site, the draft preview (with a
// preview token), and the contact form intake. No CORS: browsers do not call it.
var builder = WebApplication.CreateBuilder(args);

var enumConverter = new JsonStringEnumConverter(JsonNamingPolicy.CamelCase);
builder.Services.AddControllers()
    .AddJsonOptions(options => options.JsonSerializerOptions.Converters.Add(enumConverter));
builder.Services.ConfigureHttpJsonOptions(options => options.SerializerOptions.Converters.Add(enumConverter));
builder.Services.AddOpenApi();
builder.Services.AddResultProblemDetails(ValidationMessages.English);
builder.Services.AddPublicOutputCache();
builder.Services.AddBrickhouseDomain();
builder.Services.AddBrickhouseDatabase();
builder.Services.AddScoped<SiteContentService>();
builder.Services.AddContactRequestsDomain();
builder.Services.AddContactRequestPersistence();
builder.Services.AddContactRequestIntake();

// Postgres is critical: every response reads it.
builder.Services.AddHealthChecks()
    .AddNpgSql(
        provider => DatabaseInstaller.GetConnectionString(provider.GetRequiredService<IConfiguration>()),
        name: "postgresql",
        failureStatus: HealthStatus.Unhealthy,
        tags: [HealthEndpoints.CriticalTag]);

var app = builder.Build();

// Forwarded headers (from known proxies only), the no-store marker and the contact form's rate limiter.
app.UseContactRequestIntake();
app.UseExceptionHandler();
app.UseOutputCache();

// The contact intake is the only write: it runs in a transaction saved once, like every non-GET request.
app.UseCustomTransactionMiddleware<BrickhouseDbContext>();

app.MapOpenApi();
app.MapHealthEndpoint();
app.MapControllers();

await app.RunAsync();

/// <summary>The seam <c>WebApplicationFactory&lt;Program&gt;</c> binds to in the API tests.</summary>
public partial class Program;
