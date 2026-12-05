using AwesomeAssertions;
using Brickhouse.Domain.Activity;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Publishing;
using Brickhouse.Domain.Redirects;
using Brickhouse.Domain.Tests.Fixtures;
using Shared.Domain;
using static Brickhouse.Domain.Tests.Fixtures.IssueSummary;

namespace Brickhouse.Domain.Tests.Pages;

public class PagePublishingServiceTests
{
    private static readonly DateTime Now = DomainFixtures.Now;
    private readonly InMemorySite _site = InMemorySite.WithLanguages();

    [Fact]
    public async Task PublishAsync_UnknownPage_FailsWithNotFound()
    {
        var (result, _) = await _site.PagePublishing.PublishAsync(Guid.CreateVersion7(), DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Page.NotFound).Should().BeTrue();
    }

    [Fact]
    public async Task PublishAsync_CompletePage_PublishesAVersionWithItsRoutes()
    {
        var page = _site.Add(DomainFixtures.Page(Complete(("nl", "over"), ("en", "about"))));

        var (result, change) = await _site.PagePublishing.PublishAsync(page.Id, DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        change.Applied.Should().BeTrue();
        change.Issues.Should().BeEmpty();
        page.Status.Should().Be(PublicationStatus.Published);
        page.PublishedBy.Should().Be(DomainFixtures.Editor);
        page.RouteKeys().Should().BeEquivalentTo([new RouteKey("nl", "over"), new RouteKey("en", "about")]);
        _site.Pages.Versions.Should().ContainSingle().Which.Should().BeEquivalentTo(new { PageId = page.Id, Number = 1 });
        _site.Activity.Actions.Should().Equal(ActivityActions.PagePublished);
        _site.Redirects.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task PublishAsync_IncompletePage_IsRefusedWithErrors()
    {
        var page = _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "over")).WithSections(
            DomainFixtures.Section("text", """{ "note": "n" }"""))));

        var (_, change) = await _site.PagePublishing.PublishAsync(page.Id, DomainFixtures.Edit(), CancellationToken.None);

        change.Applied.Should().BeFalse();
        change.Issues.Summary().Should().Equal(Error(IssueCodes.ValueRequired, "sections[0].values.body.nl"));
        page.Published.Should().BeNull();
        _site.Pages.Versions.Should().BeEmpty();
        _site.Activity.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task PublishAsync_WithTheSlugOfALivePage_IsRefused()
    {
        _site.Add(DomainFixtures.PublishedPage(Complete(("nl", "over"))));
        var page = _site.Add(DomainFixtures.Page(Complete(("nl", "over"))));

        var (_, change) = await _site.PagePublishing.PublishAsync(page.Id, DomainFixtures.Edit(), CancellationToken.None);

        change.Applied.Should().BeFalse();
        change.Issues.Summary().Should().Equal(Error(IssueCodes.SlugDuplicate, "localized.nl.slug"));
    }

    [Fact]
    public async Task PublishAsync_ChangedSlug_RedirectsTheOldPathAndRepointsRedirectsToIt()
    {
        var page = _site.Add(DomainFixtures.PublishedPage(Complete(("nl", "over"), ("en", "about"))));
        var older = _site.Add(DomainFixtures.Redirect("/oud", "/over", Redirect.Temporary));
        page.SaveDraft(page.Revision, Complete(("nl", "over-ons"), ("en", "about")), DomainFixtures.Edit());

        await _site.PagePublishing.PublishAsync(page.Id, DomainFixtures.Edit(), CancellationToken.None);

        _site.Redirects.Items.Select(redirect => (redirect.FromPath, redirect.ToPath, redirect.StatusCode, redirect.IsAutomatic))
            .Should().BeEquivalentTo([("/oud", "/over-ons", Redirect.Temporary, false), ("/over", "/over-ons", Redirect.Permanent, true)]);
        older.UpdatedAt.Should().Be(Now);
    }

    [Fact]
    public async Task PublishAsync_SlugBackToARedirectedPath_RemovesThatRedirect()
    {
        var page = _site.Add(DomainFixtures.PublishedPage(Complete(("nl", "over-ons"))));
        _site.Add(DomainFixtures.Redirect("/over", "/over-ons", automatic: true));
        page.SaveDraft(page.Revision, Complete(("nl", "over")), DomainFixtures.Edit());

        await _site.PagePublishing.PublishAsync(page.Id, DomainFixtures.Edit(), CancellationToken.None);

        _site.Redirects.Items.Select(redirect => (redirect.FromPath, redirect.ToPath)).Should().Equal(("/over-ons", "/over"));
    }

    [Fact]
    public async Task PublishAsync_TellsSearchEnginesEveryLivePath()
    {
        var page = _site.Add(DomainFixtures.Page(Complete(("nl", "over"), ("en", "about"))));

        await _site.PagePublishing.PublishAsync(page.Id, DomainFixtures.Edit(), CancellationToken.None);

        _site.SearchEngines.Batches.Should().ContainSingle().Which.Should().BeEquivalentTo(["/over", "/en/about"]);
    }

    [Fact]
    public async Task PublishAsync_ChangedOrWithdrawnLanguage_AlsoTellsSearchEnginesTheOldPaths()
    {
        var page = _site.Add(DomainFixtures.PublishedPage(Complete(("nl", "over"), ("en", "about"), ("de", "ueber"))));
        page.SaveDraft(page.Revision, Complete(("nl", "over-ons"), ("en", "about")), DomainFixtures.Edit());

        await _site.PagePublishing.PublishAsync(page.Id, DomainFixtures.Edit(), CancellationToken.None);

        _site.SearchEngines.Paths.Should().BeEquivalentTo(["/over", "/over-ons", "/en/about", "/de/ueber"]);
    }

    [Fact]
    public async Task PublishAsync_Refused_TellsSearchEnginesNothing()
    {
        var page = _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "over")).WithSections(
            DomainFixtures.Section("text", """{ "note": "n" }"""))));

        await _site.PagePublishing.PublishAsync(page.Id, DomainFixtures.Edit(), CancellationToken.None);

        _site.SearchEngines.Batches.Should().BeEmpty();
    }

    [Fact]
    public async Task ScheduleAsync_UnknownPage_FailsWithNotFound()
    {
        var (result, _) = await _site.PagePublishing.ScheduleAsync(
            Guid.CreateVersion7(), Now.AddDays(1), DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Page.NotFound).Should().BeTrue();
    }

    [Fact]
    public async Task ScheduleAsync_InThePast_IsRefused()
    {
        var page = _site.Add(DomainFixtures.Page(Complete(("nl", "over"))));

        var (result, _) = await _site.PagePublishing.ScheduleAsync(page.Id, Now.AddMinutes(-1), DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Page.ScheduleInPast).Should().BeTrue();
        page.ScheduledPublishAt.Should().BeNull();
        _site.Activity.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task ScheduleAsync_InTheFuture_RecordsItAndReportsWhatWouldBlockPublication()
    {
        var page = _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "over")).WithSections(
            DomainFixtures.Section("text", """{ "note": "n" }"""))));

        var (result, change) = await _site.PagePublishing.ScheduleAsync(page.Id, Now.AddDays(1), DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        change.Applied.Should().BeTrue();
        change.Issues.Summary().Should().Equal(Error(IssueCodes.ValueRequired, "sections[0].values.body.nl"));
        page.ScheduledPublishAt.Should().Be(Now.AddDays(1));
        _site.Activity.Actions.Should().Equal(ActivityActions.PageScheduled);
    }

    [Fact]
    public async Task ScheduleAsync_Null_Unschedules()
    {
        var page = _site.Add(DomainFixtures.Page(Complete(("nl", "over"))));
        page.Schedule(Now.AddDays(1), Now);

        await _site.PagePublishing.ScheduleAsync(page.Id, null, DomainFixtures.Edit(), CancellationToken.None);

        page.ScheduledPublishAt.Should().BeNull();
        _site.Activity.Actions.Should().Equal(ActivityActions.PageUnscheduled);
    }

    [Fact]
    public async Task PublishDueAsync_NothingDue_PublishesNothing()
    {
        var page = _site.Add(DomainFixtures.Page(Complete(("nl", "over"))));
        page.Schedule(Now.AddDays(1), Now);

        var outcome = await _site.PagePublishing.PublishDueAsync(SchedulerEdit(Now.AddHours(1)), CancellationToken.None);

        outcome.Should().Be(new ScheduledPublication(0, 0));
        page.Published.Should().BeNull();
        _site.Activity.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task PublishDueAsync_PublishesDuePagesAndUnschedulesThoseThatCannotBe()
    {
        var ready = Scheduled(Complete(("nl", "klaar")), Now.AddHours(1));
        var broken = Scheduled(DomainFixtures.Document(("nl", "kapot")).WithSections(DomainFixtures.Section("text", "{}")), Now.AddHours(1));
        var later = Scheduled(Complete(("nl", "later")), Now.AddDays(2));

        var outcome = await _site.PagePublishing.PublishDueAsync(SchedulerEdit(Now.AddHours(2)), CancellationToken.None);

        outcome.Should().Be(new ScheduledPublication(1, 1));
        ready.PublishedBy.Should().Be(Edit.SchedulerUser);
        ready.ScheduledPublishAt.Should().BeNull();
        broken.Published.Should().BeNull();
        broken.ScheduledPublishAt.Should().BeNull();
        later.ScheduledPublishAt.Should().Be(Now.AddDays(2));
        _site.Activity.Items.Select(entry => (entry.Action, entry.TargetId)).Should().BeEquivalentTo(
            [(ActivityActions.PagePublished, (Guid?)ready.Id), (ActivityActions.PageScheduledPublishFailed, (Guid?)broken.Id)]);
    }

    [Fact]
    public async Task PublishDueAsync_TwoDuePagesWithTheSameSlug_PublishesOnlyOneAtThatAddress()
    {
        var first = Scheduled(Complete(("nl", "actie")), Now.AddHours(1));
        var second = Scheduled(Complete(("nl", "actie")), Now.AddHours(1));

        var outcome = await _site.PagePublishing.PublishDueAsync(SchedulerEdit(Now.AddHours(2)), CancellationToken.None);

        outcome.Should().Be(new ScheduledPublication(1, 1));
        first.RouteKeys().Concat(second.RouteKeys()).Should().ContainSingle();
    }

    [Fact]
    public async Task PublishDueAsync_TellsSearchEnginesThePathsOfThePublishedPagesOnly()
    {
        Scheduled(Complete(("nl", "klaar")), Now.AddHours(1));
        Scheduled(DomainFixtures.Document(("nl", "kapot")).WithSections(DomainFixtures.Section("text", "{}")), Now.AddHours(1));

        await _site.PagePublishing.PublishDueAsync(SchedulerEdit(Now.AddHours(2)), CancellationToken.None);

        _site.SearchEngines.Paths.Should().Equal("/klaar");
    }

    private Page Scheduled(PageDocument document, DateTime at)
    {
        var page = _site.Add(DomainFixtures.Page(document, _site.Pages.Items.Count));
        page.Schedule(at, Now);
        return page;
    }

    private static Edit SchedulerEdit(DateTime at) => new(Edit.SchedulerUser, at);

    private static PageDocument Complete(params (string Language, string Slug)[] slugs) =>
        DomainFixtures.Document(slugs).WithSections(DomainFixtures.Section("text", DomainFixtures.TextValues));
}
