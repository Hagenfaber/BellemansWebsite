using AwesomeAssertions;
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
using Brickhouse.Domain.Tests.Fixtures;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace Brickhouse.Domain.Tests;

public class DomainInstallerTests
{
    [Theory]
    [InlineData(typeof(ContentModelProvider), ServiceLifetime.Singleton)]
    [InlineData(typeof(IContentModelSource), ServiceLifetime.Singleton)]
    [InlineData(typeof(TimeProvider), ServiceLifetime.Singleton)]
    [InlineData(typeof(DocumentValidator), ServiceLifetime.Singleton)]
    [InlineData(typeof(MediaUrls), ServiceLifetime.Singleton)]
    [InlineData(typeof(PreviewTokens), ServiceLifetime.Singleton)]
    [InlineData(typeof(SiteRenderer), ServiceLifetime.Singleton)]
    [InlineData(typeof(ActivityLog), ServiceLifetime.Scoped)]
    [InlineData(typeof(DocumentValidationContextFactory), ServiceLifetime.Scoped)]
    [InlineData(typeof(SiteSnapshotLoader), ServiceLifetime.Scoped)]
    [InlineData(typeof(RouteResolver), ServiceLifetime.Scoped)]
    [InlineData(typeof(IConfigureOptions<MediaOptions>), ServiceLifetime.Transient)]
    [InlineData(typeof(IConfigureOptions<PreviewOptions>), ServiceLifetime.Transient)]
    public void AddBrickhouseDomain_RegistersTheReadSide(Type serviceType, ServiceLifetime lifetime)
    {
        new ServiceCollection().AddBrickhouseDomain()
            .Should().Contain(descriptor => descriptor.ServiceType == serviceType && descriptor.Lifetime == lifetime);
    }

    [Theory]
    [InlineData(typeof(LanguageService))]
    [InlineData(typeof(LanguageStatisticsService))]
    [InlineData(typeof(PageEditingService))]
    [InlineData(typeof(PagePublishingService))]
    [InlineData(typeof(PageStructureService))]
    [InlineData(typeof(GlobalsService))]
    [InlineData(typeof(RedirectAutomation))]
    [InlineData(typeof(RedirectService))]
    [InlineData(typeof(MediaUsageFinder))]
    [InlineData(typeof(MediaService))]
    [InlineData(typeof(SiteExporter))]
    [InlineData(typeof(ContentSeeder))]
    public void AddBrickhouseEditing_RegistersTheEditingServicesPerScope(Type serviceType)
    {
        new ServiceCollection().AddBrickhouseEditing()
            .Should().ContainSingle(descriptor => descriptor.ServiceType == serviceType)
            .Which.Lifetime.Should().Be(ServiceLifetime.Scoped);
    }

    [Fact]
    public void AddBrickhouseDomain_KeepsAClockAndASectionLibraryTheHostRegistered()
    {
        var services = new ServiceCollection()
            .AddSingleton(TimeProvider.System)
            .AddSingleton<IContentModelSource, TestContentModel>()
            .AddBrickhouseDomain();

        services.Should().ContainSingle(descriptor => descriptor.ServiceType == typeof(TimeProvider));
        services.Should().ContainSingle(descriptor => descriptor.ServiceType == typeof(IContentModelSource))
            .Which.ImplementationType.Should().Be<TestContentModel>();
    }

    [Fact]
    public void AddBrickhouseEditing_TellsSearchEnginesNothingUnlessTheHostRegisteredANotifier()
    {
        new ServiceCollection().AddBrickhouseEditing()
            .Should().ContainSingle(descriptor => descriptor.ServiceType == typeof(ISearchEngineNotifier))
            .Which.ImplementationType.Should().Be<NoSearchEngineNotifier>();

        new ServiceCollection().AddSingleton<ISearchEngineNotifier, RecordingSearchEngineNotifier>().AddBrickhouseEditing()
            .Should().ContainSingle(descriptor => descriptor.ServiceType == typeof(ISearchEngineNotifier))
            .Which.ImplementationType.Should().Be<RecordingSearchEngineNotifier>();
    }

    [Fact]
    public void AddBrickhouseEditing_LeavesTheReadSideToAddBrickhouseDomain()
    {
        new ServiceCollection().AddBrickhouseEditing()
            .Should().NotContain(descriptor => descriptor.ServiceType == typeof(ContentModelProvider));
    }
}
