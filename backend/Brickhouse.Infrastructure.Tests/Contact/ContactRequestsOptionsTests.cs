using AwesomeAssertions;
using Brickhouse.Infrastructure.Contact;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Brickhouse.Infrastructure.Tests.Contact;

public class ContactRequestsOptionsTests
{
    [Fact]
    public void Defaults_LogSenderAndTheDocumentedValues()
    {
        var options = new ContactRequestsOptions();

        options.Sender.Should().Be(ContactSenderKind.Log);
        options.RetentionDays.Should().Be(90);
        options.DispatchInterval.Should().Be(TimeSpan.FromSeconds(10));
        options.SendSpacing.Should().Be(TimeSpan.FromSeconds(1));
        options.Graph.AuthorityHost.Should().Be("https://login.microsoftonline.com/");
        options.Graph.GraphBaseUrl.Should().Be("https://graph.microsoft.com");
        options.Graph.Timeout.Should().Be(TimeSpan.FromSeconds(15));
        options.Graph.TenantId.Should().BeEmpty();
        options.Graph.SenderMailbox.Should().BeEmpty();
        options.Graph.Recipients.Should().BeEmpty();
    }

    [Fact]
    public void RecipientAddresses_SplitsCommaAndSemicolonSeparatedEntries()
    {
        var graph = new GraphMailOptions { Recipients = ["a@example.org, b@example.org", " c@example.org;A@example.org ", "  "] };

        graph.RecipientAddresses.Should().Equal("a@example.org", "b@example.org", "c@example.org");
    }

    [Fact]
    public void MissingSettings_NamesEveryEmptySetting()
    {
        new GraphMailOptions { Recipients = [" , "] }.MissingSettings()
            .Should().Equal("TenantId", "ClientId", "ClientSecret", "SenderMailbox", "Recipients");
    }

    [Fact]
    public void Validator_DefaultOptions_Succeed()
    {
        new ContactRequestsOptionsValidator().Validate(null, new ContactRequestsOptions()).Succeeded.Should().BeTrue();
    }

    [Fact]
    public void Validator_UnworkableValues_FailNamingEachSetting()
    {
        var options = new ContactRequestsOptions
        {
            RetentionDays = 0,
            DispatchIntervalSeconds = 0,
            SendSpacingMilliseconds = -1,
            Graph = new GraphMailOptions { TimeoutSeconds = 0, AuthorityHost = "http://login.test", GraphBaseUrl = "graph" },
        };

        var result = new ContactRequestsOptionsValidator().Validate(null, options);

        result.Failed.Should().BeTrue();
        result.Failures.Should().HaveCount(6).And.Contain(failure => failure.Contains("ContactRequests:Graph:AuthorityHost"));
    }

    [Fact]
    public void StartupCheck_GraphWithMissingSettings_WarnsWithTheirNamesOnly()
    {
        var logger = new TestLogger<ContactNotificationsStartupCheck>();
        var options = new ContactRequestsOptions
        {
            Sender = ContactSenderKind.Graph,
            Graph = new GraphMailOptions { TenantId = "tenant-value", ClientId = "client-value", SenderMailbox = "box@example.org" },
        };

        new ContactNotificationsStartupCheck(Options.Create(options), logger).Run();

        var entry = logger.Entries.Should().ContainSingle().Subject;
        entry.Level.Should().Be(LogLevel.Warning);
        entry.Message.Should().Contain("ContactRequests:Graph:ClientSecret, ContactRequests:Graph:Recipients")
            .And.NotContain("tenant-value").And.NotContain("box@example.org");
    }

    [Fact]
    public void StartupCheck_CompleteGraph_SaysHowManyRecipients()
    {
        var logger = new TestLogger<ContactNotificationsStartupCheck>();
        var harness = new GraphSenderHarness();
        var options = new ContactRequestsOptions { Sender = ContactSenderKind.Graph, Graph = harness.Options };

        new ContactNotificationsStartupCheck(Options.Create(options), logger).Run();

        var entry = logger.Entries.Should().ContainSingle().Subject;
        entry.Level.Should().Be(LogLevel.Information);
        entry.Values["RecipientCount"].Should().Be(2);
    }

    [Fact]
    public void StartupCheck_LogSender_SaysNoEmailIsSent()
    {
        var logger = new TestLogger<ContactNotificationsStartupCheck>();

        new ContactNotificationsStartupCheck(Options.Create(new ContactRequestsOptions()), logger).Run();

        logger.Entries.Should().ContainSingle(entry => entry.Level == LogLevel.Information && entry.Message.Contains("no email is sent"));
    }
}
