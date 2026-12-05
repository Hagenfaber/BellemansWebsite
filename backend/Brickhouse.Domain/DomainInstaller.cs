using Brickhouse.Domain.Activity;
using Brickhouse.Domain.ContentModel;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Export;
using Brickhouse.Domain.Globals;
using Brickhouse.Domain.Languages;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Redirects;
using Brickhouse.Domain.Search;
using Brickhouse.Domain.Seeding;
using Brickhouse.Domain.Site;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace Brickhouse.Domain;

public static class DomainInstaller
{
    /// <summary>
    /// Adds what every host reads with: the section library, document validation, site rendering and
    /// route resolution, media URLs and preview tokens. Repositories come from <c>AddBrickhouseDatabase</c>.
    /// </summary>
    public static IServiceCollection AddBrickhouseDomain(this IServiceCollection services)
    {
        services.TryAddSingleton(TimeProvider.System);
        services.TryAddSingleton<IContentModelSource, EmbeddedContentModelSource>();
        services.AddSingleton<ContentModelProvider>();
        services.AddSingleton<DocumentValidator>();
        services.AddOptions<MediaOptions>().BindConfiguration(MediaOptions.SectionName);
        services.AddOptions<PreviewOptions>().BindConfiguration(PreviewOptions.SectionName);
        services.AddSingleton<MediaUrls>();
        services.AddSingleton<PreviewTokens>();
        services.AddSingleton<SiteRenderer>();
        services.AddScoped<ActivityLog>();
        services.AddScoped<DocumentValidationContextFactory>();
        services.AddScoped<SiteSnapshotLoader>();
        services.AddScoped<RouteResolver>();
        return services;
    }

    /// <summary>
    /// Adds the editing services the Admin API uses on top of <see cref="AddBrickhouseDomain"/>: pages,
    /// globals, media, redirects, languages, export and seeding. They need the media storage and image
    /// processing from the infrastructure. Search engines are told nothing unless the host registers an
    /// <see cref="ISearchEngineNotifier"/>.
    /// </summary>
    public static IServiceCollection AddBrickhouseEditing(this IServiceCollection services)
    {
        services.AddScoped<LanguageService>();
        services.AddScoped<LanguageStatisticsService>();
        services.AddScoped<PageEditingService>();
        services.AddScoped<PagePublishingService>();
        services.AddScoped<PageStructureService>();
        services.AddScoped<GlobalsService>();
        services.AddScoped<RedirectAutomation>();
        services.AddScoped<RedirectService>();
        services.AddScoped<MediaUsageFinder>();
        services.AddScoped<MediaService>();
        services.AddScoped<SiteExporter>();
        services.AddScoped<ContentSeeder>();
        services.AddScoped<ContactEmailSeeder>();
        services.TryAddSingleton<ISearchEngineNotifier, NoSearchEngineNotifier>();
        return services;
    }
}
