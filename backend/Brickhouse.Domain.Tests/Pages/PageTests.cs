using AwesomeAssertions;
using Brickhouse.Domain.Activity;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Publishing;
using Brickhouse.Domain.Tests.Fixtures;
using Shared.Domain;

namespace Brickhouse.Domain.Tests.Pages;

public class PageTests
{
    private static readonly DateTime Now = DomainFixtures.Now;

    [Fact]
    public void Create_IsAnUnpublishedPageThatIsNotHome()
    {
        var page = Page.Create(DomainFixtures.Document(("nl", "over")), 3, DomainFixtures.Edit());

        page.IsHome.Should().BeFalse();
        page.SortOrder.Should().Be(3);
        page.CreatedAt.Should().Be(Now);
        page.CreatedBy.Should().Be(DomainFixtures.Editor);
        page.Revision.Should().Be(1);
        page.Published.Should().BeNull();
        page.Routes.Should().BeEmpty();
        page.ScheduledPublishAt.Should().BeNull();
        page.Id.Version.Should().Be(7);
        page.Identity.Should().Be(new PageIdentity(page.Id, IsHome: false));
    }

    [Fact]
    public void Publish_RoutesEveryLanguageThePageIsPublishedIn()
    {
        var page = DomainFixtures.Page(WithUnpublishedGerman(DomainFixtures.Document(("nl", "over"), ("en", "about"))));

        var publication = page.Publish(DomainFixtures.Edit());

        publication.Version.Should().Be(1);
        publication.Previous.Should().BeEmpty();
        publication.Current.Should().BeEquivalentTo([new RouteKey("nl", "over"), new RouteKey("en", "about")]);
        page.RouteKeys().Should().BeEquivalentTo(publication.Current);
        page.Routes.Should().AllSatisfy(route => route.PageId.Should().Be(page.Id));
    }

    [Fact]
    public void Publish_AgainNumbersTheNextVersion()
    {
        var page = DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "over")));

        page.Publish(DomainFixtures.Edit()).Version.Should().Be(2);
        page.LatestVersion.Should().Be(2);
    }

    [Fact]
    public void Publish_AfterASlugChange_MovesOnlyThatRoute()
    {
        var page = DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "over"), ("en", "about")));
        var english = page.Routes.Single(route => route.Language == "en");
        page.SaveDraft(page.Revision, DomainFixtures.Document(("nl", "over-ons"), ("en", "about")), DomainFixtures.Edit());

        var publication = page.Publish(DomainFixtures.Edit());

        publication.Previous.Should().BeEquivalentTo([new RouteKey("nl", "over"), new RouteKey("en", "about")]);
        publication.Current.Should().BeEquivalentTo([new RouteKey("en", "about"), new RouteKey("nl", "over-ons")]);
        page.Routes.Should().Contain(english);
    }

    [Fact]
    public void Publish_AfterUnpublishingALanguage_DropsItsRoute()
    {
        var page = DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "over"), ("en", "about")));
        var draft = page.Draft with
        {
            Localized = new Dictionary<string, PageLocalization>
            {
                ["nl"] = DomainFixtures.Localization("over"),
                ["en"] = DomainFixtures.Localization("about", published: false),
            },
        };
        page.SaveDraft(page.Revision, draft, DomainFixtures.Edit());

        page.Publish(DomainFixtures.Edit());

        page.RouteKeys().Should().Equal(new RouteKey("nl", "over"));
    }

    [Fact]
    public void Publish_ClearsTheSchedule()
    {
        var page = DomainFixtures.Page(DomainFixtures.Document(("nl", "over")));
        page.Schedule(Now.AddDays(1), Now);

        page.Publish(DomainFixtures.Edit());

        page.ScheduledPublishAt.Should().BeNull();
    }

    [Theory]
    [InlineData(-60)]
    [InlineData(0)]
    public void Schedule_NotInTheFuture_IsRefused(int seconds)
    {
        var page = DomainFixtures.Page(DomainFixtures.Document(("nl", "over")));

        var result = page.Schedule(Now.AddSeconds(seconds), Now);

        result.HasError(ValidationKeys.Page.ScheduleInPast).Should().BeTrue();
        page.ScheduledPublishAt.Should().BeNull();
    }

    [Fact]
    public void Schedule_InTheFuture_IsKeptUntilCleared()
    {
        var page = DomainFixtures.Page(DomainFixtures.Document(("nl", "over")));

        page.Schedule(Now.AddSeconds(1), Now).IsSuccessful.Should().BeTrue();
        page.ScheduledPublishAt.Should().Be(Now.AddSeconds(1));

        page.Schedule(null, Now).IsSuccessful.Should().BeTrue();
        page.ScheduledPublishAt.Should().BeNull();
    }

    [Fact]
    public void MoveTo_ChangesTheSortOrder()
    {
        var page = DomainFixtures.Page(DomainFixtures.Document(("nl", "over")));

        page.MoveTo(7);

        page.SortOrder.Should().Be(7);
    }

    [Fact]
    public void CreateSeeded_IsPublishedAsVersionOneWithItsOwnId()
    {
        var id = Guid.CreateVersion7();
        var edit = new Edit(Edit.SeedUser, Now);

        var page = Page.CreateSeeded(id, isHome: true, sortOrder: 0, DomainFixtures.Document(("nl", ""), ("en", "")), edit);

        page.Id.Should().Be(id);
        page.IsHome.Should().BeTrue();
        page.LatestVersion.Should().Be(1);
        page.Status.Should().Be(PublicationStatus.Published);
        page.PublishedBy.Should().Be(Edit.SeedUser);
        page.RouteKeys().Should().BeEquivalentTo([new RouteKey("nl", ""), new RouteKey("en", "")]);
    }

    [Fact]
    public void PageVersion_IsACopyOfThePublishedDocument()
    {
        var page = DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "over")));
        var edit = new Edit("publisher", Now.AddHours(2));

        var version = PageVersion.Create(page, 1, edit);

        version.PageId.Should().Be(page.Id);
        version.Number.Should().Be(1);
        version.Document.Should().NotBeSameAs(page.Published);
        DocumentJson.AreEqual(version.Document, page.Published).Should().BeTrue();
        version.PublishedAt.Should().Be(edit.At);
        version.PublishedBy.Should().Be("publisher");
    }

    [Fact]
    public void PageTargets_NameThePageByItsLabel()
    {
        var page = DomainFixtures.Page(new PageDocument
        {
            Localized = new Dictionary<string, PageLocalization> { ["nl"] = DomainFixtures.Localization("over", label: "Over ons") },
        });

        PageTargets.For(page, "nl").Should().Be(new ActivityTarget(ActivityTargets.Page, page.Id, "Over ons"));
    }

    private static PageDocument WithUnpublishedGerman(PageDocument document) => document with
    {
        Localized = new Dictionary<string, PageLocalization>(document.Localized) { ["de"] = DomainFixtures.Localization("ueber", published: false) },
    };
}
