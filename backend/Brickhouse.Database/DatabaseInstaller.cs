using Brickhouse.Database.Configuration;
using Brickhouse.Database.Repositories;
using Brickhouse.Database.Seeding;
using Brickhouse.Domain.Activity;
using Brickhouse.Domain.Contact;
using Brickhouse.Domain.Globals;
using Brickhouse.Domain.Languages;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Redirects;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Shared.Database;

namespace Brickhouse.Database;

public static class DatabaseInstaller
{
    /// <summary>The name of the CMS connection string (<c>ConnectionStrings:Brickhouse</c>).</summary>
    public const string ConnectionStringName = "Brickhouse";

    /// <summary>
    /// Adds the scoped DbContext factory and the repositories.
    /// </summary>
    public static IServiceCollection AddBrickhouseDatabase(this IServiceCollection services)
    {
        // Read when first resolved rather than now, so a test host's configuration is the one that counts.
        services.AddSingleton(provider => ReadSettings(provider.GetRequiredService<IConfiguration>()));

        services.AddScoped<ICustomDbContextFactory<BrickhouseDbContext>>(provider =>
            new BrickhouseDbContextFactory(
                provider.GetRequiredService<DatabaseSettings>(),
                GetConnectionString(provider.GetRequiredService<IConfiguration>())));

        services.AddScoped<ILanguageRepository, LanguageRepository>();
        services.AddScoped<IPageRepository, PageRepository>();
        services.AddScoped<IGlobalsRepository, GlobalsRepository>();
        services.AddScoped<IMediaRepository, MediaRepository>();
        services.AddScoped<IRedirectRepository, RedirectRepository>();
        services.AddScoped<IActivityRepository, ActivityRepository>();

        // Here rather than with the contact requests: the seeder fills it, and the Public API's intake
        // reads it to decide on an automatic reply.
        services.AddScoped<IContactEmailTemplateRepository, ContactEmailTemplateRepository>();

        return services;
    }

    /// <summary>
    /// Adds the migration and seeding runner the Admin API calls at startup, reading the seed bundle from
    /// <c>Site:SeedPath</c>. Needs the editing services (<c>AddBrickhouseEditing</c>).
    /// </summary>
    public static IServiceCollection AddBrickhouseSeeding(this IServiceCollection services)
    {
        services.TryAddSingleton<ISeedDataSource>(provider => new DirectorySeedDataSource(
            provider.GetRequiredService<IConfiguration>().GetSection(SiteOptions.SectionName).Get<SiteOptions>()?.SeedPath));
        services.AddScoped<DatabaseInitializer>();
        return services;
    }

    private static DatabaseSettings ReadSettings(IConfiguration configuration) =>
        configuration.GetSection(DatabaseSettings.SectionName).Get<DatabaseSettings>() ?? new DatabaseSettings();

    /// <summary>
    /// The connection string, or a startup error naming the key. Npgsql accepts an empty string and
    /// only fails on the first query, with an error naming no configuration key.
    /// </summary>
    public static string GetConnectionString(IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString(ConnectionStringName);
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException($"ConnectionStrings:{ConnectionStringName} is not configured.");
        }

        return connectionString;
    }
}
