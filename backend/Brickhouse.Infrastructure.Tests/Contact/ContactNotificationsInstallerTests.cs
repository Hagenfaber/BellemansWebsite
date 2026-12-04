using AwesomeAssertions;
using Brickhouse.Domain.Contact;
using Brickhouse.Infrastructure.Contact;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace Brickhouse.Infrastructure.Tests.Contact;

public class ContactNotificationsInstallerTests
{
    [Fact]
    public void AddContactNotifications_WithoutConfiguration_UsesTheLogSender()
    {
        using var services = Build([]);

        services.GetRequiredService<IContactNotificationSender>().Should().BeOfType<LogContactNotificationSender>();
        services.GetRequiredService<ContactNotificationsStartupCheck>().Should().NotBeNull();
    }

    [Fact]
    public void AddContactNotifications_GraphSelected_UsesOneGraphSender()
    {
        using var services = Build(new Dictionary<string, string?> { ["ContactRequests:Sender"] = "Graph" });

        var sender = services.GetRequiredService<IContactNotificationSender>();

        sender.Should().BeOfType<GraphContactNotificationSender>();
        services.GetRequiredService<IContactNotificationSender>().Should().BeSameAs(sender);
    }

    [Fact]
    public void AddContactNotifications_BindsTheSection()
    {
        using var services = Build(new Dictionary<string, string?>
        {
            ["ContactRequests:RetentionDays"] = "30",
            ["ContactRequests:DispatchIntervalSeconds"] = "20",
            ["ContactRequests:SendSpacingMilliseconds"] = "2000",
            ["ContactRequests:Graph:TenantId"] = "tenant",
            ["ContactRequests:Graph:ClientId"] = "client",
            ["ContactRequests:Graph:ClientSecret"] = "secret",
            ["ContactRequests:Graph:SenderMailbox"] = "website@example.org",
            ["ContactRequests:Graph:Recipients:0"] = "a@example.org,b@example.org",
            ["ContactRequests:Graph:TimeoutSeconds"] = "5",
        });

        var options = services.GetRequiredService<IOptions<ContactRequestsOptions>>().Value;

        options.RetentionDays.Should().Be(30);
        options.DispatchIntervalSeconds.Should().Be(20);
        options.SendSpacingMilliseconds.Should().Be(2000);
        options.Graph.MissingSettings().Should().BeEmpty();
        options.Graph.RecipientAddresses.Should().Equal("a@example.org", "b@example.org");
        options.Graph.TimeoutSeconds.Should().Be(5);
    }

    [Fact]
    public void AddContactNotifications_InvalidSettings_FailTheStartupValidation()
    {
        using var services = Build(new Dictionary<string, string?> { ["ContactRequests:DispatchIntervalSeconds"] = "0" });

        var act = () => services.GetRequiredService<IStartupValidator>().Validate();

        act.Should().Throw<OptionsValidationException>().WithMessage("*DispatchIntervalSeconds*");
    }

    private static ServiceProvider Build(Dictionary<string, string?> settings)
    {
        var configuration = new ConfigurationBuilder().AddInMemoryCollection(settings).Build();
        return new ServiceCollection()
            .AddSingleton<IConfiguration>(configuration)
            .AddLogging()
            .AddContactNotifications()
            .BuildServiceProvider(new ServiceProviderOptions { ValidateOnBuild = true, ValidateScopes = true });
    }
}
