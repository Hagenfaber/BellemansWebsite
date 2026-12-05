using AwesomeAssertions;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Publishing;
using Brickhouse.Domain.Redirects;
using Brickhouse.Domain.Seeding;
using Brickhouse.Domain.Tests.Fixtures;
using Moq;

namespace Brickhouse.Domain.Tests.Seeding;

public class ContentSeederTests
{
    private const string PhotoFile = "photos/hero.jpg";
    private static readonly byte[] Jpeg = [0xFF, 0xD8, 0xFF, 0xE0, 0x01, 0x02];

    private readonly InMemorySite _site = new();
    private readonly SeedReport _report = new();
    private readonly Mock<ISeedFiles> _files = new();

    public ContentSeederTests()
    {
        _files.Setup(files => files.Open(PhotoFile)).Returns(() => new MemoryStream(Jpeg));
    }

    [Fact]
    public async Task SeedLanguagesAsync_EmptyDatabase_AddsEverySeededLanguage()
    {
        await SeedLanguagesAsync(new("nl", "Nederlands", true, false), new("en", "English", false, true), new("de", "Deutsch", false, false));

        _site.Languages.Items.Select(language => (language.Code, language.IsDefault, language.IsPublished))
            .Should().Equal(("nl", true, true), ("en", false, true), ("de", false, false));
        _site.Languages.Items.Should().AllSatisfy(language => language.CreatedAt.Should().Be(DomainFixtures.Now));
        _report.LanguagesAdded.Should().Be(3);
    }

    [Fact]
    public async Task SeedLanguagesAsync_ExistingCodes_AreLeftUntouched()
    {
        _site.Languages.Save(DomainFixtures.Language("nl", "Vlaams", isDefault: true));

        await SeedLanguagesAsync(new("nl", "Nederlands", true, true), new("en", "English", false, true));

        _site.Languages.Items.Select(language => language.Name).Should().Equal("Vlaams", "English");
        _report.LanguagesAdded.Should().Be(1);
    }

    [Fact]
    public async Task SeedLanguagesAsync_ADefaultWhileThereIsOne_IsNotMadeTheDefault()
    {
        _site.Languages.Save(DomainFixtures.Language("nl", isDefault: true));

        await SeedLanguagesAsync(new("fr", "Francais", true, true), new("de", "Deutsch", true, false));

        _site.Languages.Items.Select(language => (language.Code, language.IsDefault, language.IsPublished))
            .Should().Equal(("nl", true, true), ("fr", false, true), ("de", false, false));
    }

    [Fact]
    public async Task SeedLanguagesAsync_TwoSeededDefaults_TheFirstWins()
    {
        await SeedLanguagesAsync(new("nl", "Nederlands", true, true), new("en", "English", true, true));

        _site.Languages.Items.Where(language => language.IsDefault).Select(language => language.Code).Should().Equal("nl");
    }

    [Fact]
    public async Task SeedLanguagesAsync_InvalidLanguage_IsRejected()
    {
        await SeedLanguagesAsync(new("NL", "Nederlands", true, true), new("en", " ", false, true));

        _site.Languages.Items.Should().BeEmpty();
        _report.Rejections.Should().BeEquivalentTo(
            [new SeedRejection("NL", ["Language.CodeInvalid"]), new SeedRejection("en", ["Language.NameRequired"])]);
    }

    [Fact]
    public async Task SeedMediaAsync_NewFile_IsImportedUnderItsSeedId()
    {
        var seed = MediaSeed(Guid.CreateVersion7());

        await SeedMediaAsync(seed);

        var asset = _site.Media.Items.Should().ContainSingle().Which;
        asset.Should().BeEquivalentTo(new { seed.Id, FileName = "hero.jpg", FocalX = 0.3, FocalY = 0.7, CreatedBy = Edit.SeedUser });
        asset.Alt.Should().BeEquivalentTo(new Dictionary<string, string> { ["nl"] = "Held" });
        _site.Storage.Keys.Should().Contain($"images/{seed.Id}/original.jpg");
        _report.MediaAdded.Should().Be(1);
    }

    [Fact]
    public async Task SeedMediaAsync_SeedFileMissing_IsRejected()
    {
        await SeedMediaAsync(MediaSeed(Guid.CreateVersion7(), "photos/missing.jpg"));

        _report.Rejections.Should().BeEquivalentTo([new SeedRejection("photos/missing.jpg", ["Media.FileRequired"])]);
        _site.Media.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task SeedMediaAsync_UnsupportedFile_IsRejected()
    {
        _files.Setup(files => files.Open("notes.txt")).Returns(() => new MemoryStream("hello"u8.ToArray()));

        await SeedMediaAsync(MediaSeed(Guid.CreateVersion7(), "notes.txt"));

        _report.Rejections.Should().BeEquivalentTo([new SeedRejection("notes.txt", ["Media.UnsupportedType"])]);
    }

    [Fact]
    public async Task SeedMediaAsync_ExistingFileThatIsStored_IsLeftAlone()
    {
        var asset = _site.Add(DomainFixtures.Image());
        await _site.Storage.PutAsync(asset.OriginalKey, new MemoryStream(Jpeg), "image/jpeg", CancellationToken.None);

        await SeedMediaAsync(MediaSeed(asset.Id));

        _site.ImageProcessor.Calls.Should().Be(0);
        _report.MediaAdded.Should().Be(0);
        _report.MediaRestored.Should().Be(0);
        _report.Rejections.Should().BeEmpty();
    }

    [Fact]
    public async Task SeedMediaAsync_ExistingFileMissingFromStorage_IsStoredAgain()
    {
        var asset = _site.Add(DomainFixtures.Image());

        await SeedMediaAsync(MediaSeed(asset.Id));

        _site.Storage.Keys.Should().Contain(asset.OriginalKey);
        _site.Media.Items.Should().Equal(asset);
        _report.MediaRestored.Should().Be(1);
    }

    [Fact]
    public async Task SeedMediaAsync_ExistingFileMissingFromStorageAndSeed_IsRejected()
    {
        var asset = _site.Add(DomainFixtures.Image());

        await SeedMediaAsync(MediaSeed(asset.Id, "photos/gone.jpg"));

        _report.Rejections.Should().BeEquivalentTo([new SeedRejection("photos/gone.jpg", ["Media.FileRequired"])]);
        _report.MediaRestored.Should().Be(0);
    }

    [Fact]
    public async Task SeedContentAsync_EmptySite_PublishesTheGlobalsAndPagesAsVersionOne()
    {
        var site = InMemorySite.WithLanguages();
        var home = new PageSeed(Guid.CreateVersion7(), true, 0, DomainFixtures.Document(("nl", ""), ("en", "")));
        var about = new PageSeed(Guid.CreateVersion7(), false, 1, DomainFixtures.Document(("nl", "over")).WithSections(
            DomainFixtures.Section("hero", $$"""
                { "title": { "nl": "Over" }, "cards": [ { "id": "{{Guid.CreateVersion7()}}", "values": { "title": { "nl": "Kaart" } } } ],
                  "cta": { "nl": { "label": "Home", "target": { "kind": "page", "pageId": "{{home.Id}}" } } } }
                """)));

        await site.Seeder.SeedContentAsync(Globals("""{ "siteName": { "nl": "Example" } }"""), [home, about], [], _report, CancellationToken.None);

        var globals = site.Globals.Items.Should().ContainSingle().Which;
        globals.Should().BeEquivalentTo(new { Status = PublicationStatus.Published, LatestVersion = 1, PublishedBy = Edit.SeedUser });
        site.Globals.Versions.Should().ContainSingle().Which.Number.Should().Be(1);
        site.Pages.Items.Select(page => (page.Id, page.IsHome, page.SortOrder)).Should().Equal((home.Id, true, 0), (about.Id, false, 1));
        site.Pages.Items.Should().AllSatisfy(page =>
            page.Should().BeEquivalentTo(new { Status = PublicationStatus.Published, LatestVersion = 1, PublishedBy = Edit.SeedUser }));
        site.Pages.Items[1].RouteKeys().Should().ContainSingle();
        site.Pages.Versions.Select(version => (version.PageId, version.Number)).Should().Equal((home.Id, 1), (about.Id, 1));
        _report.Should().BeEquivalentTo(new { GlobalsAdded = true, PagesAdded = 2, Warnings = 0, Rejections = Array.Empty<SeedRejection>() });
    }

    [Fact]
    public async Task SeedContentAsync_ExistingGlobalsAndPages_AreKept()
    {
        var site = InMemorySite.WithLanguages();
        var globals = site.AddGlobals(Globals("""{ "siteName": { "nl": "Existing" } }"""));
        var page = site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "bestaand"))));

        await site.Seeder.SeedContentAsync(
            Globals("""{ "siteName": { "nl": "Seed" } }"""),
            [new PageSeed(Guid.CreateVersion7(), false, 1, DomainFixtures.Document(("nl", "over")))],
            [],
            _report,
            CancellationToken.None);

        site.Globals.Items.Should().Equal(globals);
        site.Pages.Items.Should().Equal(page);
        _report.GlobalsAdded.Should().BeFalse();
        _report.PagesAdded.Should().Be(0);
    }

    [Fact]
    public async Task SeedContentAsync_WithoutGlobalsInTheSeed_SeedsNoGlobals()
    {
        var site = InMemorySite.WithLanguages();

        await site.Seeder.SeedContentAsync(null, [], [], _report, CancellationToken.None);

        site.Globals.Items.Should().BeEmpty();
        _report.GlobalsAdded.Should().BeFalse();
    }

    [Fact]
    public async Task SeedContentAsync_DocumentsWithErrors_AreRejectedAndTheRestIsSeeded()
    {
        var site = InMemorySite.WithLanguages();
        var broken = new PageSeed(Guid.CreateVersion7(), false, 1, DomainFixtures.Document(("nl", "kapot")).WithSections(
            DomainFixtures.Section("carousel", "{}")));
        var incomplete = new PageSeed(Guid.CreateVersion7(), false, 2, DomainFixtures.Document(("nl", "half")).WithSections(
            DomainFixtures.Section("text", """{ "note": "n" }""")));

        await site.Seeder.SeedContentAsync(
            Globals("""{ "siteName": { "nl": "Example" }, "primary": "red" }"""), [broken, incomplete], [], _report, CancellationToken.None);

        _report.Rejections.Should().BeEquivalentTo(
        [
            new SeedRejection("globals", ["values.primary: value.wrongKind — Expected a colour like #1a2b3c."]),
            new SeedRejection(broken.Id.ToString(), ["sections[0].type: section.unknownType — There is no section type 'carousel'."]),
        ]);
        site.Pages.Items.Select(page => page.Id).Should().Equal(incomplete.Id);
        _report.PagesAdded.Should().Be(1);
        _report.Warnings.Should().Be(1);
    }

    [Fact]
    public async Task SeedContentAsync_PostBeforeItsBlogPage_IsSeededUnderIt()
    {
        var site = InMemorySite.WithLanguages();
        var blog = new PageSeed(Guid.CreateVersion7(), false, 1, DomainFixtures.Document(("nl", "blog"), ("en", "blog")));
        var post = new PageSeed(
            Guid.CreateVersion7(), false, 0, DomainFixtures.PostDocument(new DateOnly(2025, 1, 15), ("nl", "artikel"), ("en", "article")),
            PageKind.Post, blog.Id);

        await site.Seeder.SeedContentAsync(null, [post, blog], [], _report, CancellationToken.None);

        _report.Rejections.Should().BeEmpty();
        var seeded = site.Pages.Items.Single(page => page.Id == post.Id);
        seeded.Should().BeEquivalentTo(new { Kind = PageKind.Post, ParentId = (Guid?)blog.Id });
        seeded.RouteKeys().Should().BeEquivalentTo([new RouteKey("nl", "blog/artikel"), new RouteKey("en", "blog/article")]);
    }

    [Fact]
    public async Task SeedContentAsync_PostWithoutAValidBlogPageOrPageWithAParent_IsRejected()
    {
        var site = InMemorySite.WithLanguages();
        var home = new PageSeed(Guid.CreateVersion7(), true, 0, DomainFixtures.Document(("nl", "")));
        var orphan = new PageSeed(
            Guid.CreateVersion7(), false, 0, DomainFixtures.PostDocument(new DateOnly(2025, 1, 15), ("nl", "artikel")), PageKind.Post, home.Id);
        var child = new PageSeed(Guid.CreateVersion7(), false, 1, DomainFixtures.Document(("nl", "kind")), PageKind.Page, home.Id);

        await site.Seeder.SeedContentAsync(null, [home, orphan, child], [], _report, CancellationToken.None);

        _report.Rejections.Should().BeEquivalentTo(
        [
            new SeedRejection(child.Id.ToString(), [ValidationKeys.Page.ParentNotAllowed.TranslationKey]),
            new SeedRejection(orphan.Id.ToString(), [ValidationKeys.Page.BlogPageInvalid.TranslationKey]),
        ]);
        site.Pages.Items.Select(page => page.Id).Should().Equal(home.Id);
    }

    [Fact]
    public async Task SeedContentAsync_SeedsTheRedirectsExceptFromLivePathsAndDuplicates()
    {
        var site = InMemorySite.WithLanguages();
        var about = new PageSeed(Guid.CreateVersion7(), false, 1, DomainFixtures.Document(("nl", "over")));
        RedirectRule[] redirects =
        [
            new("/wiki", "/over", 301), new("/OVER", "/", 301), new("/wiki/", "/", 302), new("oud", "/over", 302), new("", "/", 301),
        ];

        await site.Seeder.SeedContentAsync(null, [about], redirects, _report, CancellationToken.None);

        site.Redirects.Items.Select(redirect => (redirect.FromPath, redirect.ToPath, redirect.StatusCode, redirect.IsAutomatic))
            .Should().Equal(("/wiki", "/over", 301, false), ("/oud", "/over", 302, false));
        _report.RedirectsAdded.Should().Be(2);
        _report.Rejections.Should().BeEquivalentTo(
        [
            new SeedRejection("/OVER", [ValidationKeys.Redirect.FromPathIsLivePage.TranslationKey]),
            new SeedRejection("/wiki/", [ValidationKeys.Redirect.AlreadyExists.TranslationKey]),
            new SeedRejection("", [ValidationKeys.Redirect.FromPathInvalid.TranslationKey]),
        ]);
    }

    [Fact]
    public async Task SeedContentAsync_SiteWithPages_SeedsNoRedirects()
    {
        var site = InMemorySite.WithLanguages();
        site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "bestaand"))));

        await site.Seeder.SeedContentAsync(null, [], [new("/wiki", "/", 301)], _report, CancellationToken.None);

        site.Redirects.Items.Should().BeEmpty();
    }

    private static GlobalsDocument Globals(string values) => new() { Values = DomainFixtures.Json(values) };

    private static MediaSeed MediaSeed(Guid id, string file = PhotoFile) =>
        new(id, MediaKind.Image, file, 0.3, 0.7, new Dictionary<string, string> { ["nl"] = "Held" });

    private Task SeedLanguagesAsync(params LanguageSeed[] seeds) => _site.Seeder.SeedLanguagesAsync(seeds, _report, CancellationToken.None);

    private Task SeedMediaAsync(params MediaSeed[] seeds) => _site.Seeder.SeedMediaAsync(seeds, _files.Object, _report, CancellationToken.None);
}
