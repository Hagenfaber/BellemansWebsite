using AwesomeAssertions;
using Brickhouse.Domain.Contact;
using Brickhouse.Domain.Publishing;
using Brickhouse.Domain.Seeding;
using Brickhouse.Domain.Tests.Contact;
using Brickhouse.Domain.Tests.Fixtures;
using Microsoft.Extensions.Time.Testing;

namespace Brickhouse.Domain.Tests.Seeding;

public class ContactEmailSeederTests
{
    private readonly InMemoryContactEmailTemplateRepository _templates = new();
    private readonly InMemoryLanguageRepository _languages = new();
    private readonly SeedReport _report = new();
    private readonly ContactEmailSeeder _sut;

    public ContactEmailSeederTests()
    {
        _languages.Items.Add(DomainFixtures.Language("nl", "Nederlands", isDefault: true));
        _languages.Items.Add(DomainFixtures.Language("en", "English"));
        _sut = new ContactEmailSeeder(_templates, _languages, new FakeTimeProvider(new DateTimeOffset(DomainFixtures.Now)));
    }

    [Fact]
    public async Task SeedAsync_EmptySite_SeedsTheNotificationAndTheRepliesAsSeed()
    {
        await _sut.SeedAsync(Seed(), _report, CancellationToken.None);

        _report.ContactEmailTemplatesAdded.Should().Be(3);
        _report.Rejections.Should().BeEmpty();
        _templates.Items.Select(template => (template.Kind, template.LanguageCode, template.Enabled, template.Subject, template.UpdatedBy))
            .Should().Equal(
                (ContactEmailKind.Notification, null, true, "Nieuw van {{name}}", Edit.SeedUser),
                (ContactEmailKind.AutoReply, "nl", true, "Bedankt, {{name}}", Edit.SeedUser),
                (ContactEmailKind.AutoReply, "en", false, "Thanks, {{name}}", Edit.SeedUser));
    }

    [Fact]
    public async Task SeedAsync_ATemplateExists_SeedsNothing()
    {
        _templates.AddAutoReply("nl", subject: "Eigen tekst");

        await _sut.SeedAsync(Seed(), _report, CancellationToken.None);

        _report.ContactEmailTemplatesAdded.Should().Be(0);
        _templates.Items.Should().ContainSingle().Which.Subject.Should().Be("Eigen tekst");
    }

    [Fact]
    public async Task SeedAsync_UnknownLanguageOrInvalidTemplate_IsRejectedAndTheRestSeeded()
    {
        var seed = new ContactEmailsSeed(
            new ContactEmailSeed(null, true, "{{naam}}", "<p>x</p>"),
            [new ContactEmailSeed("fr", true, "Merci", "<p>Merci</p>"), new ContactEmailSeed("nl", true, "Bedankt", null)]);

        await _sut.SeedAsync(seed, _report, CancellationToken.None);

        _templates.Items.Should().BeEmpty();
        _report.Rejections.Select(rejection => (rejection.Subject, rejection.Reasons.Single())).Should().Equal(
            ("contact-emails:notification", "contactEmail.placeholder.unknown"),
            ("contact-emails:autoReply:fr", "contactEmail.language.unknown"),
            ("contact-emails:autoReply:nl", "contactEmail.html.required"));
    }

    [Fact]
    public async Task SeedAsync_NoSeed_SeedsNothing()
    {
        await _sut.SeedAsync(null, _report, CancellationToken.None);

        _templates.Items.Should().BeEmpty();
    }

    private static ContactEmailsSeed Seed() => new(
        new ContactEmailSeed(null, true, "Nieuw van {{name}}", "<p>{{message}}</p>"),
        [
            new ContactEmailSeed("nl", true, "Bedankt, {{name}}", "<p>Hey {{name}}</p>"),
            new ContactEmailSeed("en", false, "Thanks, {{name}}", "<p>Hi {{name}}</p>"),
        ]);
}
