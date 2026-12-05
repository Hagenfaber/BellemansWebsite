using AwesomeAssertions;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Tests.Fixtures;

namespace Brickhouse.Domain.Tests.Media;

public class MediaUsageFinderTests
{
    private static readonly Guid MediaId = Guid.CreateVersion7();
    private readonly InMemorySite _site = InMemorySite.WithLanguages();

    [Fact]
    public async Task FindAsync_ImageInADraftSection_IsOneUsageWhateverTheLanguages()
    {
        var section = DomainFixtures.Section("hero", $$"""
            { "image": { "nl": { "mediaId": "{{MediaId}}" }, "en": { "mediaId": "{{MediaId}}", "alt": "Photo" } } }
            """);
        var page = _site.Add(DomainFixtures.Page(Labelled("Over ons").WithSections(section)));

        var usages = await FindAsync();

        usages.Should().Equal(new MediaUsage(
            MediaId, MediaUsageFinder.PageTarget, page.Id, "Over ons", section.Id, "Hero", "image", MediaUsageFinder.DraftDocument));
    }

    [Fact]
    public async Task FindAsync_InAPublishedPage_IsUsedByTheDraftAndThePublishedDocument()
    {
        _site.Add(DomainFixtures.PublishedPage(Labelled("Over").WithSections(
            DomainFixtures.Section("hero", $$"""{ "video": { "mediaId": "{{MediaId}}" } }"""))));

        var usages = await FindAsync();

        usages.Select(usage => (usage.Field, usage.Document)).Should().BeEquivalentTo(
            [("video", MediaUsageFinder.DraftDocument), ("video", MediaUsageFinder.PublishedDocument)]);
    }

    [Fact]
    public async Task FindAsync_InListItems_NamesTheListAndItsField()
    {
        _site.Add(DomainFixtures.Page(Labelled("Over").WithSections(DomainFixtures.Section("hero", $$"""
            { "cards": [
                { "id": "{{Guid.CreateVersion7()}}", "values": { "photo": { "nl": { "mediaId": "{{MediaId}}" } } } },
                { "id": "{{Guid.CreateVersion7()}}", "values": { "clip": { "mediaId": "{{MediaId}}" } } }
            ] }
            """))));

        var usages = await FindAsync();

        usages.Select(usage => usage.Field).Should().Equal("cards.photo", "cards.clip");
    }

    [Fact]
    public async Task FindAsync_AsSocialImage_IsAUsageOutsideSections()
    {
        var document = new PageDocument
        {
            Localized = new Dictionary<string, PageLocalization>
            {
                ["nl"] = DomainFixtures.Localization("over", label: "Over") with { OgImage = new ImageReference(MediaId, null) },
            },
        };
        var page = _site.Add(DomainFixtures.Page(document));

        var usages = await FindAsync();

        usages.Should().Equal(new MediaUsage(
            MediaId, MediaUsageFinder.PageTarget, page.Id, "Over", null, null, "ogImage", MediaUsageFinder.DraftDocument));
    }

    [Fact]
    public async Task FindAsync_AsAPostsCoverImage_IsAUsageOutsideSections()
    {
        var blog = _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "blog"))));
        var document = DomainFixtures.Document(("nl", "artikel")) with { Post = new PostMetadata(null, new ImageReference(MediaId, null)) };
        var post = _site.Add(DomainFixtures.Post(blog, document));

        var usages = await FindAsync();

        usages.Should().Equal(new MediaUsage(
            MediaId, MediaUsageFinder.PageTarget, post.Id, "artikel", null, null, "post.coverImage", MediaUsageFinder.DraftDocument));
    }

    [Fact]
    public async Task FindAsync_InTheGlobals_IsUsedByTheDraftAndThePublishedGlobals()
    {
        _site.AddGlobals(new GlobalsDocument
        {
            Values = DomainFixtures.Json($$"""
                { "logo": { "nl": { "mediaId": "{{MediaId}}" } },
                  "socials": [ { "id": "{{Guid.CreateVersion7()}}", "values": { "badge": { "nl": { "mediaId": "{{MediaId}}" } } } } ] }
                """),
        });

        var usages = await FindAsync();

        usages.Should().BeEquivalentTo(
        [
            Globals("logo", MediaUsageFinder.DraftDocument), Globals("socials.badge", MediaUsageFinder.DraftDocument),
            Globals("logo", MediaUsageFinder.PublishedDocument), Globals("socials.badge", MediaUsageFinder.PublishedDocument),
        ]);
    }

    [Fact]
    public async Task FindAsync_InUnpublishedGlobals_IsOnlyUsedByTheDraft()
    {
        _site.AddGlobals(new GlobalsDocument { Values = DomainFixtures.Json($$"""{ "logo": { "nl": { "mediaId": "{{MediaId}}" } } }""") }, publish: false);

        var usages = await FindAsync();

        usages.Should().Equal(Globals("logo", MediaUsageFinder.DraftDocument));
    }

    [Fact]
    public async Task FindAsync_OtherFilesAndUnknownSectionTypes_AreNotUsages()
    {
        _site.Add(DomainFixtures.Page(Labelled("Over").WithSections(
            DomainFixtures.Section("carousel", $$"""{ "image": { "nl": { "mediaId": "{{MediaId}}" } } }"""),
            DomainFixtures.Section("hero", $$"""{ "image": { "nl": { "mediaId": "{{Guid.CreateVersion7()}}" } } }"""))));

        (await FindAsync()).Should().BeEmpty();
        (await _site.UsageFinder.FindAllAsync(CancellationToken.None)).Should().ContainSingle();
    }

    [Theory]
    [InlineData("[]")]
    [InlineData("""{ "image": "photo.jpg", "video": [], "cards": { "photo": 1 } }""")]
    [InlineData("""{ "image": { "nl": { "mediaId": "not-a-guid" } }, "cards": [ { "id": "x" } ] }""")]
    public void References_InValuesOfTheWrongShape_AreNone(string values)
    {
        MediaUsageFinder.References(DomainFixtures.Json(values), TestContentModel.FieldsOf("hero"), string.Empty).Should().BeEmpty();
    }

    private Task<IReadOnlyList<MediaUsage>> FindAsync() => _site.UsageFinder.FindAsync(MediaId, CancellationToken.None);

    private static PageDocument Labelled(string label) => new()
    {
        Localized = new Dictionary<string, PageLocalization> { ["nl"] = DomainFixtures.Localization("over", label: label) },
    };

    private static MediaUsage Globals(string field, string document) =>
        new(MediaId, MediaUsageFinder.GlobalsTarget, null, MediaUsageFinder.GlobalsLabel, null, null, field, document);
}
