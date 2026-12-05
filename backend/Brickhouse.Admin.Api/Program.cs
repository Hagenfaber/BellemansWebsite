using System.Text.Json;
using System.Text.Json.Serialization;
using Brickhouse.Admin.Api.Authentication;
using Brickhouse.Admin.Api.ContactRequests;
using Brickhouse.Admin.Api.Publishing;
using Brickhouse.Admin.Api.Startup;
using Brickhouse.Database;
using Brickhouse.Domain;
using Brickhouse.Domain.Contact;
using Brickhouse.Infrastructure;
using Brickhouse.Infrastructure.Contact;
using Brickhouse.Infrastructure.IndexNow;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Shared.Api.HealthChecks;
using Shared.Api.Middlewares;
using Shared.Api.Mvc;

// The authenticated content management API. Only the Admin BFF calls it, with the signed-in user's
// Keycloak access token. At startup it ensures the media bucket, migrates and seeds when configured to.
var builder = WebApplication.CreateBuilder(args);

// Enums travel by camelCase name (status "published", kind "image", severity "error"), in responses
// and in the OpenAPI document alike.
var enumConverter = new JsonStringEnumConverter(JsonNamingPolicy.CamelCase);
builder.Services.AddControllers()
    .AddJsonOptions(options => options.JsonSerializerOptions.Converters.Add(enumConverter));
builder.Services.ConfigureHttpJsonOptions(options => options.SerializerOptions.Converters.Add(enumConverter));
builder.Services.AddOpenApi();
builder.Services.AddResultProblemDetails(ValidationMessages.English);
builder.Services.AddAdminAuthentication(builder.Configuration);
builder.Services.AddBrickhouseDomain();
builder.Services.AddBrickhouseEditing();
builder.Services.AddBrickhouseDatabase();
builder.Services.AddBrickhouseSeeding();
builder.Services.AddBrickhouseInfrastructure();
builder.Services.AddHostedService<StartupInitializationService>();
builder.Services.AddHostedService<ScheduledPublishingJob>();
builder.Services.AddIndexNow();
builder.Services.AddHostedService<IndexNowSubmissionJob>();
builder.Services.AddContactRequestsDomain();
builder.Services.AddContactRequestPersistence();
builder.Services.AddContactNotifications();
builder.Services.AddContactRequestDelivery();

// Postgres is critical: every request reads or writes it.
builder.Services.AddHealthChecks()
    .AddNpgSql(
        provider => DatabaseInstaller.GetConnectionString(provider.GetRequiredService<IConfiguration>()),
        name: "postgresql",
        failureStatus: HealthStatus.Unhealthy,
        tags: [HealthEndpoints.CriticalTag]);

var app = builder.Build();

// Above everything that can throw, so a ResultException rethrown by the transaction middleware is
// written as a 400 ValidationProblemDetails.
app.UseExceptionHandler();

app.UseAuthentication();
app.UseAuthorization();

// Below UseAuthorization, so a refused request never opens a transaction. Every non-GET request
// that reaches an endpoint runs inside one and is saved once, after the action succeeds.
app.UseCustomTransactionMiddleware<BrickhouseDbContext>();

// The document enumerates every route; only a developer's own host publishes it.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi().AllowAnonymous();
}

app.MapHealthEndpoint();
app.MapControllers();

await app.RunAsync();

/// <summary>The seam <c>WebApplicationFactory&lt;Program&gt;</c> binds to in the API tests.</summary>
public partial class Program;
