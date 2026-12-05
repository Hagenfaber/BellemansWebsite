using AwesomeAssertions;
using Brickhouse.Domain.Activity;
using Brickhouse.Domain.Contact;
using Brickhouse.Domain.Tests.Fixtures;
using Microsoft.Extensions.Time.Testing;
using Moq;
using Shared.Domain;

namespace Brickhouse.Domain.Tests.Contact;

public class ContactEmailTemplateServiceTests
{
    private readonly InMemoryContactEmailTemplateRepository _templates = new();
    private readonly InMemoryLanguageRepository _languages = new();
    private readonly InMemoryActivityRepository _activity = new();
    private readonly Mock<IContactEmailSender> _sender = new();
    private readonly List<ContactEmail> _sent = [];
    private readonly ContactEmailTemplateService _sut;

    public ContactEmailTemplateServiceTests()
    {
        _languages.Items.Add(DomainFixtures.Language("nl", "Nederlands", isDefault: true));
        _languages.Items.Add(DomainFixtures.Language("en", "English"));
        _sender.Setup(sender => sender.SendAsync(It.IsAny<ContactEmail>(), It.IsAny<CancellationToken>()))
            .Callback<ContactEmail, CancellationToken>((email, _) => _sent.Add(email))
            .ReturnsAsync(ContactDeliveryResult.Success(202, "Accepted", TimeSpan.Zero));
        _sut = new ContactEmailTemplateService(
            _templates, _languages, new ContactEmailComposer(_templates), _sender.Object, new ActivityLog(_activity),
            new FakeTimeProvider(new DateTimeOffset(DomainFixtures.Now)));
    }

    [Fact]
    public async Task GetAsync_NothingStored_ReturnsTheBuiltInNotificationAndAnEmptyReplyPerLanguage()
    {
        var overview = await _sut.GetAsync(CancellationToken.None);

        overview.Notification.IsDefault.Should().BeTrue();
        overview.Notification.Enabled.Should().BeTrue();
        overview.Notification.Subject.Should().Be(ContactEmailDefaults.NotificationSubject);
        overview.AutoReplies.Should().Equal(
            new ContactEmailTemplateView(ContactEmailKind.AutoReply, "nl", false, "", "", false, null, null),
            new ContactEmailTemplateView(ContactEmailKind.AutoReply, "en", false, "", "", false, null, null));
    }

    [Fact]
    public async Task SaveNotificationAsync_StoresItAndRecordsTheActivity()
    {
        var (result, view) = await _sut.SaveNotificationAsync(" Van {{ name }} ", "<p>{{message}}</p>", DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        view.Should().Be(new ContactEmailTemplateView(
            ContactEmailKind.Notification, null, true, "Van {{ name }}", "<p>{{message}}</p>", false, DomainFixtures.Now, DomainFixtures.Editor));
        (await _sut.GetAsync(CancellationToken.None)).Notification.IsDefault.Should().BeFalse();
        var entry = _activity.Items.Should().ContainSingle().Subject;
        entry.Action.Should().Be(ActivityActions.ContactEmailUpdated);
        entry.TargetType.Should().Be(ActivityTargets.ContactEmail);
    }

    [Fact]
    public async Task SaveNotificationAsync_Twice_UpdatesTheOneTemplate()
    {
        await _sut.SaveNotificationAsync("Een", "<p>1</p>", DomainFixtures.Edit(), CancellationToken.None);
        await _sut.SaveNotificationAsync("Twee", "<p>2</p>", DomainFixtures.Edit(), CancellationToken.None);

        _templates.Items.Should().ContainSingle().Which.Subject.Should().Be("Twee");
    }

    [Theory]
    [InlineData("", "<p>x</p>", "contactEmail.subject.required")]
    [InlineData("x", " ", "contactEmail.html.required")]
    [InlineData("{{naam}}", "<p>x</p>", "contactEmail.placeholder.unknown")]
    [InlineData("x", "<p>{{ Name }}</p>", "contactEmail.placeholder.unknown")]
    public async Task SaveNotificationAsync_Invalid_IsRefused(string subject, string html, string key)
    {
        var (result, _) = await _sut.SaveNotificationAsync(subject, html, DomainFixtures.Edit(), CancellationToken.None);

        result.ValidationMessages.Select(message => message.TranslationKey).Should().Equal(key);
        _templates.Items.Should().BeEmpty();
        _activity.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task SaveNotificationAsync_TooLong_IsRefusedWithTheMaximum()
    {
        var (result, _) = await _sut.SaveNotificationAsync(
            new string('s', 201), new string('h', ContactEmailTemplate.HtmlMaxLength + 1), DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.ContactEmail.SubjectTooLong).Should().BeTrue();
        result.HasError(ValidationKeys.ContactEmail.HtmlTooLong).Should().BeTrue();
    }

    [Fact]
    public async Task SaveNotificationAsync_UnknownPlaceholder_IsNamedOnItsField()
    {
        var (result, _) = await _sut.SaveNotificationAsync("{{ naam }}", "<p>{{foo}}</p>", DomainFixtures.Edit(), CancellationToken.None);

        result.ValidationMessages.Select(message => (message.KeyDefinition.FieldName, message.Parameters.Single()))
            .Should().Equal(("subject", "{{ naam }}"), ("html", "{{foo}}"));
    }

    [Fact]
    public async Task ResetNotificationAsync_DeletesTheStoredOneAndRecordsTheActivity()
    {
        await _sut.SaveNotificationAsync("Een", "<p>1</p>", DomainFixtures.Edit(), CancellationToken.None);

        await _sut.ResetNotificationAsync(DomainFixtures.Edit(), CancellationToken.None);
        await _sut.ResetNotificationAsync(DomainFixtures.Edit(), CancellationToken.None);

        _templates.Items.Should().BeEmpty();
        _activity.Actions.Should().Equal(ActivityActions.ContactEmailUpdated, ActivityActions.ContactEmailReset);
    }

    [Fact]
    public async Task SaveAutoReplyAsync_Disabled_MayBeEmptyButIsValidatedWhenFilledIn()
    {
        var (empty, view) = await _sut.SaveAutoReplyAsync("en", false, "", "", DomainFixtures.Edit(), CancellationToken.None);
        var (unknown, _) = await _sut.SaveAutoReplyAsync("en", false, "{{x}}", "", DomainFixtures.Edit(), CancellationToken.None);
        var (enabled, _) = await _sut.SaveAutoReplyAsync("en", true, "", "", DomainFixtures.Edit(), CancellationToken.None);

        empty.IsSuccessful.Should().BeTrue();
        view.Enabled.Should().BeFalse();
        view.LanguageCode.Should().Be("en");
        unknown.HasError(ValidationKeys.ContactEmail.SubjectPlaceholderUnknown).Should().BeTrue();
        enabled.HasError(ValidationKeys.ContactEmail.SubjectRequired).Should().BeTrue();
        enabled.HasError(ValidationKeys.ContactEmail.HtmlRequired).Should().BeTrue();
    }

    [Fact]
    public async Task SaveAutoReplyAsync_UnknownLanguage_IsRefused()
    {
        var (result, _) = await _sut.SaveAutoReplyAsync("fr", true, "Merci", "<p>Merci</p>", DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.ContactEmail.LanguageUnknown).Should().BeTrue();
        _templates.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task SaveAutoReplyAsync_Enabled_IsListedInLanguageOrder()
    {
        await _sut.SaveAutoReplyAsync("en", true, "Thanks, {{name}}", "<p>Hi</p>", DomainFixtures.Edit(), CancellationToken.None);

        var overview = await _sut.GetAsync(CancellationToken.None);

        overview.AutoReplies.Select(reply => (reply.LanguageCode, reply.Enabled, reply.Subject))
            .Should().Equal(("nl", false, ""), ("en", true, "Thanks, {{name}}"));
    }

    [Fact]
    public void Preview_RendersWithTheSampleAndKeepsDataImages()
    {
        var (result, preview) = _sut.Preview("Van {{name}}", """<img src="data:image/png;base64,iVBORw0K"><p>{{message}} {{phone}} {{time}}</p>""");

        result.IsSuccessful.Should().BeTrue();
        preview.Subject.Should().Be("Van Jan Peeters");
        preview.Html.Should().Be(
            """<img src="data:image/png;base64,iVBORw0K"><p>Hallo,<br>Ik had graag een offerte voor een nieuwe website. 0470 12 34 56 04/12/2026 13:00</p>""");
    }

    [Fact]
    public void Preview_UnknownPlaceholder_IsRefused()
    {
        var (result, _) = _sut.Preview("", "{{naam}}");

        result.HasError(ValidationKeys.ContactEmail.HtmlPlaceholderUnknown).Should().BeTrue();
    }

    [Fact]
    public async Task SendTestAsync_Notification_SendsTheBuiltInOneToTheRecipients()
    {
        var (result, answer) = await _sut.SendTestAsync(ContactEmailKind.Notification, null, DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        answer.StatusCode.Should().Be(202);
        var email = _sent.Should().ContainSingle().Subject;
        email.Subject.Should().Be("Nieuw contactbericht van Jan Peeters");
        email.To.Should().BeNull();
        email.ReplyTo.Should().BeNull();
        email.RequestId.Should().BeNull();
        _activity.Actions.Should().Equal(ActivityActions.ContactEmailTested);
    }

    [Fact]
    public async Task SendTestAsync_AutoReply_SendsTheSavedOneEvenWhenDisabledButNeverToAVisitor()
    {
        _templates.AddAutoReply("en", enabled: false, subject: "Thanks, {{name}}");

        var (result, _) = await _sut.SendTestAsync(ContactEmailKind.AutoReply, "en", DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        var email = _sent.Should().ContainSingle().Subject;
        email.Kind.Should().Be(ContactEmailKind.AutoReply);
        email.Subject.Should().Be("Thanks, Jan Peeters");
        email.To.Should().BeNull("a test goes to the configured recipients");
    }

    [Fact]
    public async Task SendTestAsync_AutoReplyNotSaved_IsRefusedWithoutSending()
    {
        var (result, _) = await _sut.SendTestAsync(ContactEmailKind.AutoReply, "en", DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.ContactEmail.NotSaved).Should().BeTrue();
        _sent.Should().BeEmpty();
        _activity.Items.Should().BeEmpty();
    }
}
