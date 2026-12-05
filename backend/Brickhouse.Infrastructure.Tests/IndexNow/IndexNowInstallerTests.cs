using AwesomeAssertions;
using Brickhouse.Domain.Search;
using Brickhouse.Infrastructure.IndexNow;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace Brickhouse.Infrastructure.Tests.IndexNow;

public class IndexNowInstallerTests
{
    private static readonly Dictionary<string, string?> EnabledSettings = new()
    {
        ["IndexNow:Enabled"] = "true",
        ["IndexNow:Key"] = "4f9e2a7c1b3d5e6f8a0b2c4d6e8f0a1b",
        ["IndexNow:SiteUrl"] = "https://example.be",
        ["IndexNow:BatchDelay"] = "00:00:30",
    };

    [Fact]
    public void AddIndexNow_Disabled_TellsSearchEnginesNothing()
    {
        using var services = Build([]);

        services.GetRequiredService<ISearchEngineNotifier>().Should().BeOfType<NoSearchEngineNotifier>();
    }

    [Fact]
    public void AddIndexNow_Enabled_QueuesInTheOneQueue()
    {
        using var services = Build(EnabledSettings);

        services.GetRequiredService<ISearchEngineNotifier>().Should().BeSameAs(services.GetRequiredService<IndexNowQueue>());
        services.GetRequiredService<IndexNowClient>().Should().NotBeNull();
        services.GetRequiredService<IOptions<IndexNowOptions>>().Value.BatchDelay.Should().Be(TimeSpan.FromSeconds(30));
    }

    [Fact]
    public void AddIndexNow_ReplacesTheNotifierTheEditingServicesRegistered()
    {
        var services = new ServiceCollection()
            .AddSingleton<ISearchEngineNotifier, NoSearchEngineNotifier>()
            .AddIndexNow();

        services.Should().ContainSingle(descriptor => descriptor.ServiceType == typeof(ISearchEngineNotifier))
            .Which.ImplementationFactory.Should().NotBeNull();
    }

    [Fact]
    public void AddIndexNow_EnabledWithInvalidSettings_FailsTheStartupValidation()
    {
        using var services = Build(new Dictionary<string, string?> { ["IndexNow:Enabled"] = "true", ["IndexNow:Key"] = "short" });

        var read = () => services.GetRequiredService<IOptions<IndexNowOptions>>().Value;

        read.Should().Throw<OptionsValidationException>().WithMessage("*IndexNow:Key*IndexNow:SiteUrl*");
    }

    private static ServiceProvider Build(Dictionary<string, string?> settings) =>
        new ServiceCollection()
            .AddSingleton<IConfiguration>(new ConfigurationBuilder().AddInMemoryCollection(settings).Build())
            .AddLogging()
            .AddIndexNow()
            .BuildServiceProvider();
}
