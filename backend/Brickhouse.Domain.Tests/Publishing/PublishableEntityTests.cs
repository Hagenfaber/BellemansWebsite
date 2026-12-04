using AwesomeAssertions;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Globals;
using Brickhouse.Domain.Publishing;
using Brickhouse.Domain.Tests.Fixtures;
using Shared.Domain;

namespace Brickhouse.Domain.Tests.Publishing;

/// <summary>Draft, revision and publication mechanics, through the globals (the simplest publishable entity).</summary>
public class PublishableEntityTests
{
    private static readonly Edit Later = new("other editor", DomainFixtures.Now.AddHours(1));

    [Fact]
    public void Create_IsAnUnpublishedDraftAtRevisionOne()
    {
        var globals = SiteGlobals.Create(Globals("A"), DomainFixtures.Edit());

        globals.Id.Should().Be(SiteGlobals.SingletonId);
        globals.Revision.Should().Be(1);
        globals.Status.Should().Be(PublicationStatus.Draft);
        globals.Published.Should().BeNull();
        globals.PublishedAt.Should().BeNull();
        globals.PublishedBy.Should().BeNull();
        globals.LatestVersion.Should().Be(0);
        globals.DraftUpdatedAt.Should().Be(DomainFixtures.Now);
        globals.DraftUpdatedBy.Should().Be(DomainFixtures.Editor);
    }

    [Fact]
    public void SaveDraft_WithTheCurrentRevision_ReplacesTheDraftAndRaisesTheRevision()
    {
        var globals = SiteGlobals.Create(Globals("A"), DomainFixtures.Edit());
        var document = Globals("B");

        var result = globals.SaveDraft(1, document, Later);

        result.IsSuccessful.Should().BeTrue();
        globals.Draft.Should().BeSameAs(document);
        globals.Revision.Should().Be(2);
        globals.DraftUpdatedAt.Should().Be(Later.At);
        globals.DraftUpdatedBy.Should().Be(Later.User);
    }

    [Fact]
    public void SaveDraft_WithAStaleRevision_FailsAndKeepsTheDraft()
    {
        var globals = SiteGlobals.Create(Globals("A"), DomainFixtures.Edit());
        globals.SaveDraft(1, Globals("B"), Later);

        var result = globals.SaveDraft(1, Globals("C"), Later);

        result.HasError(ValidationKeys.Publishing.StaleRevision).Should().BeTrue();
        result.ValidationMessages.Single().Parameters.Should().Equal("2");
        globals.Revision.Should().Be(2);
        SiteNameOf(globals.Draft).Should().Be("B");
    }

    [Fact]
    public void Publish_CopiesTheDraftAndNumbersTheVersion()
    {
        var globals = SiteGlobals.Create(Globals("A"), DomainFixtures.Edit());

        var first = globals.Publish(Later);
        var second = globals.Publish(Later);

        first.Should().Be(1);
        second.Should().Be(2);
        globals.LatestVersion.Should().Be(2);
        globals.Published.Should().NotBeSameAs(globals.Draft);
        globals.Status.Should().Be(PublicationStatus.Published);
        globals.PublishedAt.Should().Be(Later.At);
        globals.PublishedBy.Should().Be(Later.User);
        globals.Revision.Should().Be(1);
    }

    [Fact]
    public void Status_AfterAnEditOfThePublishedDocument_IsChanged()
    {
        var globals = SiteGlobals.Create(Globals("A"), DomainFixtures.Edit());
        globals.Publish(DomainFixtures.Edit());

        globals.SaveDraft(globals.Revision, Globals("B"), Later);

        globals.Status.Should().Be(PublicationStatus.Changed);
    }

    [Fact]
    public void Status_WhenTheDraftIsStructurallyThePublishedDocument_IsPublished()
    {
        var globals = SiteGlobals.Create(
            new GlobalsDocument { Values = DomainFixtures.Json("""{ "siteName": { "nl": "A" }, "primary": "#123456" }""") },
            DomainFixtures.Edit());
        globals.Publish(DomainFixtures.Edit());

        var reordered = new GlobalsDocument { Values = DomainFixtures.Json("""{ "primary": "#123456", "siteName": { "nl": "A" } }""") };
        globals.SaveDraft(globals.Revision, reordered, Later);

        globals.Status.Should().Be(PublicationStatus.Published);
    }

    [Fact]
    public void Discard_WithoutAPublication_Fails()
    {
        var globals = SiteGlobals.Create(Globals("A"), DomainFixtures.Edit());

        globals.Discard(Later).HasError(ValidationKeys.Publishing.NothingPublished).Should().BeTrue();
        globals.Revision.Should().Be(1);
    }

    [Fact]
    public void Discard_MakesACopyOfThePublishedDocumentTheDraft()
    {
        var globals = SiteGlobals.Create(Globals("A"), DomainFixtures.Edit());
        globals.Publish(DomainFixtures.Edit());
        globals.SaveDraft(globals.Revision, Globals("B"), DomainFixtures.Edit());

        var result = globals.Discard(Later);

        result.IsSuccessful.Should().BeTrue();
        SiteNameOf(globals.Draft).Should().Be("A");
        globals.Draft.Should().NotBeSameAs(globals.Published);
        globals.Status.Should().Be(PublicationStatus.Published);
        globals.Revision.Should().Be(3);
        globals.DraftUpdatedBy.Should().Be(Later.User);
    }

    [Fact]
    public void RestoreDraft_CopiesTheDocumentIntoTheDraft()
    {
        var globals = SiteGlobals.Create(Globals("A"), DomainFixtures.Edit());
        globals.Publish(DomainFixtures.Edit());
        var earlier = Globals("Earlier");

        globals.RestoreDraft(earlier, Later);

        SiteNameOf(globals.Draft).Should().Be("Earlier");
        globals.Draft.Should().NotBeSameAs(earlier);
        globals.Revision.Should().Be(2);
        globals.Status.Should().Be(PublicationStatus.Changed);
    }

    [Fact]
    public void GlobalsVersion_IsACopyOfThePublishedDocument()
    {
        var globals = SiteGlobals.Create(Globals("A"), DomainFixtures.Edit());
        var number = globals.Publish(Later);

        var version = GlobalsVersion.Create(globals, number, Later);

        version.Number.Should().Be(1);
        version.Document.Should().NotBeSameAs(globals.Published);
        SiteNameOf(version.Document).Should().Be("A");
        version.PublishedAt.Should().Be(Later.At);
        version.PublishedBy.Should().Be(Later.User);
        version.Id.Should().NotBe(Guid.Empty);
    }

    [Fact]
    public void Edit_NamesTheSeederAndTheScheduler()
    {
        Edit.SeedUser.Should().Be("seed");
        Edit.SchedulerUser.Should().Be("scheduler");
    }

    private static GlobalsDocument Globals(string siteName) =>
        new() { Values = DomainFixtures.Json($$"""{ "siteName": { "nl": "{{siteName}}" } }""") };

    private static string? SiteNameOf(GlobalsDocument document) =>
        document.Values.GetProperty("siteName").GetProperty("nl").GetString();
}
