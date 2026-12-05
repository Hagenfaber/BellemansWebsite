using AwesomeAssertions;
using Brickhouse.Domain.Activity;
using Brickhouse.Domain.Contact;
using Brickhouse.Domain.Tests.Fixtures;
using Microsoft.Extensions.Time.Testing;
using Shared.Domain;

namespace Brickhouse.Domain.Tests.Contact;

public class ContactRequestServiceTests
{
    private readonly InMemoryContactRequestRepository _repository = new();
    private readonly InMemoryContactEmailTemplateRepository _templates = new();
    private readonly InMemoryActivityRepository _activity = new();
    private readonly FakeTimeProvider _time = new(new DateTimeOffset(DomainFixtures.Now));
    private readonly ContactRequestService _sut;

    public ContactRequestServiceTests()
    {
        _sut = new ContactRequestService(_repository, _templates, new ActivityLog(_activity), _time);
    }

    [Fact]
    public async Task SubmitAsync_ValidSubmission_SavesAPendingRequestDueNow()
    {
        var (result, request) = await _sut.SubmitAsync(ContactFixtures.Submission, CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        _repository.Items.Should().ContainSingle().Which.Should().BeSameAs(request);
        request.CreatedAt.Should().Be(DomainFixtures.Now);
        request.Notification.NextAttemptAt.Should().Be(DomainFixtures.Now);
        request.AutoReply.Should().BeNull("no automatic reply is enabled in its language");
        _activity.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task SubmitAsync_EnabledAutoReplyInTheLanguage_QueuesTheAutoReplyToo()
    {
        _templates.AddAutoReply("nl");

        var (_, request) = await _sut.SubmitAsync(ContactFixtures.Submission with { Language = " nl " }, CancellationToken.None);

        request.AutoReply!.Status.Should().Be(ContactRequestStatus.Pending);
        request.AutoReply.NextAttemptAt.Should().Be(DomainFixtures.Now);
        request.DueAt(DomainFixtures.Now).Should().Equal(ContactEmailKind.Notification, ContactEmailKind.AutoReply);
    }

    [Theory]
    [InlineData("en", true)]
    [InlineData("nl", false)]
    public async Task SubmitAsync_NoEnabledAutoReplyInTheLanguage_QueuesOnlyTheNotification(string templateLanguage, bool enabled)
    {
        _templates.AddAutoReply(templateLanguage, enabled);

        var (_, request) = await _sut.SubmitAsync(ContactFixtures.Submission, CancellationToken.None);

        request.AutoReply.Should().BeNull();
    }

    [Fact]
    public async Task SubmitAsync_InvalidSubmission_SavesNothing()
    {
        var (result, _) = await _sut.SubmitAsync(ContactFixtures.Submission with { Name = "" }, CancellationToken.None);

        result.HasError(ValidationKeys.Contact.NameRequired).Should().BeTrue();
        _repository.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task ListAsync_ReturnsNewestFirstWithTheTotalOfTheFilter()
    {
        var older = Arrange(ContactFixtures.Request(createdAt: DomainFixtures.Now.AddHours(-2)));
        var newer = Arrange(ContactFixtures.Request(createdAt: DomainFixtures.Now.AddHours(-1)));
        Arrange(ContactFixtures.FailedRequest());

        var list = await _sut.ListAsync(ContactRequestStatus.Pending, 0, 50, CancellationToken.None);

        list.Total.Should().Be(2);
        list.Items.Should().Equal(newer, older);
    }

    [Theory]
    [InlineData(-5, 0, 0, 1)]
    [InlineData(1, 500, 1, ContactRequestService.MaxPageSize)]
    public async Task ListAsync_KeepsSkipAndTakeInRange(int skip, int take, int expectedSkip, int expectedTake)
    {
        for (var index = 0; index < 3; index++)
        {
            Arrange(ContactFixtures.Request(createdAt: DomainFixtures.Now.AddMinutes(-index)));
        }

        var list = await _sut.ListAsync(null, skip, take, CancellationToken.None);

        list.Total.Should().Be(3);
        list.Items.Should().HaveCount(Math.Min(expectedTake, 3 - expectedSkip));
    }

    [Fact]
    public async Task GetAsync_UnknownId_FailsWithNotFound()
    {
        var (result, _) = await _sut.GetAsync(Guid.NewGuid(), CancellationToken.None);

        result.HasError(ValidationKeys.Contact.NotFound).Should().BeTrue();
    }

    [Fact]
    public async Task GetAsync_KnownId_ReturnsTheRequest()
    {
        var request = Arrange(ContactFixtures.Request());

        var (result, found) = await _sut.GetAsync(request.Id, CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        found.Should().BeSameAs(request);
    }

    [Fact]
    public async Task RetryAsync_FailedRequest_QueuesItAndRecordsTheActivity()
    {
        var request = Arrange(ContactFixtures.FailedRequest(DomainFixtures.Now.AddHours(-1)));

        var result = await _sut.RetryAsync(request.Id, DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        request.Notification.Status.Should().Be(ContactRequestStatus.Pending);
        request.Notification.NextAttemptAt.Should().Be(DomainFixtures.Now);
        var entry = _activity.Items.Should().ContainSingle().Subject;
        entry.Action.Should().Be(ActivityActions.ContactRetried);
        entry.TargetType.Should().Be(ActivityTargets.ContactRequest);
        entry.TargetId.Should().Be(request.Id);
        entry.TargetLabel.Should().Be("04/12/2026 13:00").And.NotContain("Jan");
    }

    [Fact]
    public async Task RetryAsync_PendingRequest_FailsWithoutActivity()
    {
        var request = Arrange(ContactFixtures.Request());

        var result = await _sut.RetryAsync(request.Id, DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Contact.RetryNotAllowed).Should().BeTrue();
        _activity.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task RetryAsync_UnknownId_FailsWithNotFound()
    {
        var result = await _sut.RetryAsync(Guid.NewGuid(), DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Contact.NotFound).Should().BeTrue();
    }

    [Fact]
    public async Task DeleteAsync_KnownId_DeletesAndRecordsTheActivity()
    {
        var request = Arrange(ContactFixtures.Request());

        var result = await _sut.DeleteAsync(request.Id, DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        _repository.Items.Should().BeEmpty();
        _activity.Actions.Should().Equal(ActivityActions.ContactDeleted);
    }

    [Fact]
    public async Task DeleteAsync_UnknownId_FailsWithNotFound()
    {
        var result = await _sut.DeleteAsync(Guid.NewGuid(), DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Contact.NotFound).Should().BeTrue();
    }

    [Fact]
    public async Task CountAsync_CountsPendingAndFailed()
    {
        Arrange(ContactFixtures.Request());
        Arrange(ContactFixtures.Request());
        Arrange(ContactFixtures.FailedRequest());

        var counts = await _sut.CountAsync(CancellationToken.None);

        counts.Should().Be(new ContactRequestCounts(2, 1));
    }

    private ContactRequest Arrange(ContactRequest request)
    {
        _repository.Items.Add(request);
        return request;
    }
}
