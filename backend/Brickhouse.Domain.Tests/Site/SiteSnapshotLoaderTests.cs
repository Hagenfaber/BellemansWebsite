using AwesomeAssertions;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Site;
using Brickhouse.Domain.Tests.Fixtures;

namespace Brickhouse.Domain.Tests.Site;

public class SiteSnapshotLoaderTests
{
    private readonly InMemorySite _site = InMemorySite.WithLanguages();

    [Fact]
    public async Task LoadAsync_Published_HoldsThePublishedDocumentsOnly()
    {
        var published = _site.Add(DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "over")), sortOrder: 4));
        published.SaveDraft(published.Revision, DomainFixtures.Document(("nl", "concept-titel")), DomainFixtures.Edit());
        _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "concept"))));
        var globals = _site.AddGlobals(Globals("Published"));
        globals.SaveDraft(globals.Revision, Globals("Draft"), DomainFixtures.Edit());
        var image = _site.Add(DomainFixtures.Image());

        var snapshot = await _site.SnapshotAsync();

        snapshot.Mode.Should().Be(SiteMode.Published);
        snapshot.Languages.Should().HaveCount(3);
        snapshot.Pages.Should().ContainSingle().Which.Should().BeEquivalentTo(new { published.Id, IsHome = false, SortOrder = 4 });
        snapshot.Pages[0].Document.LocalizationFor("nl")!.Slug.Should().Be("over");
        SiteNameOf(snapshot.Globals).Should().Be("Published");
        snapshot.Media.Should().ContainKey(image.Id).WhoseValue.Should().BeSameAs(image);
    }

    [Fact]
    public async Task LoadAsync_Preview_HoldsEveryDraft()
    {
        var published = _site.Add(DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "over"))));
        published.SaveDraft(published.Revision, DomainFixtures.Document(("nl", "concept-titel")), DomainFixtures.Edit());
        _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "concept")), sortOrder: 1));
        _site.AddGlobals(Globals("Draft"), publish: false);

        var snapshot = await _site.SnapshotAsync(SiteMode.Preview);

        snapshot.Pages.Select(page => page.Document.LocalizationFor("nl")!.Slug).Should().Equal("concept-titel", "concept");
        SiteNameOf(snapshot.Globals).Should().Be("Draft");
    }

    [Fact]
    public async Task LoadAsync_LastModified_IsThePublicationForVisitorsAndTheDraftSaveInPreview()
    {
        var publishedAt = DomainFixtures.Now.AddDays(-3);
        var draftSavedAt = DomainFixtures.Now.AddDays(-1);
        var page = DomainFixtures.Page(DomainFixtures.Document(("nl", "over")));
        page.Publish(DomainFixtures.Edit(publishedAt));
        page.SaveDraft(page.Revision, DomainFixtures.Document(("nl", "concept")), DomainFixtures.Edit(draftSavedAt));
        _site.Add(page);

        (await _site.SnapshotAsync()).Pages.Single().LastModified.Should().Be(publishedAt);
        (await _site.SnapshotAsync(SiteMode.Preview)).Pages.Single().LastModified.Should().Be(draftSavedAt);
    }

    [Fact]
    public async Task LoadAsync_GlobalsNeverPublished_AreEmptyForVisitors()
    {
        _site.AddGlobals(Globals("Draft"), publish: false);

        var snapshot = await _site.SnapshotAsync();

        snapshot.Globals.Values.EnumerateObject().Should().BeEmpty();
    }

    [Theory]
    [InlineData(SiteMode.Published)]
    [InlineData(SiteMode.Preview)]
    public async Task LoadAsync_WithoutGlobals_HasEmptyGlobals(SiteMode mode)
    {
        var snapshot = await _site.SnapshotAsync(mode);

        snapshot.Globals.Values.EnumerateObject().Should().BeEmpty();
    }

    private static GlobalsDocument Globals(string siteName) =>
        new() { Values = DomainFixtures.Json($$"""{ "siteName": { "nl": "{{siteName}}" } }""") };

    private static string? SiteNameOf(GlobalsDocument globals) => globals.Values.GetProperty("siteName").GetProperty("nl").GetString();
}
