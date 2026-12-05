using AwesomeAssertions;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Export;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Redirects;
using Brickhouse.Domain.Tests.Fixtures;

namespace Brickhouse.Domain.Tests.Export;

public class SiteExporterTests
{
    private const string Base = InMemorySite.MediaBaseUrl;
    private readonly InMemorySite _site = InMemorySite.WithLanguages();

    [Fact]
    public async Task ExportAsync_HoldsEverythingTheSiteIsMadeOf()
    {
        var globals = _site.AddGlobals(new GlobalsDocument { Values = DomainFixtures.Json("""{ "siteName": { "nl": "Example" } }""") });
        var page = _site.Add(DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "over")), sortOrder: 2));
        page.SaveDraft(page.Revision, DomainFixtures.Document(("nl", "over-ons")), DomainFixtures.Edit());
        _site.Add(DomainFixtures.Redirect("/oud", "/over", Redirect.Temporary, automatic: true));
        var image = _site.Add(DomainFixtures.Image(width: 700, alt: new Dictionary<string, string?> { ["nl"] = "Foto" }));
        _site.Time.Advance(TimeSpan.FromHours(1));

        var export = await _site.Exporter.ExportAsync(CancellationToken.None);

        export.FormatVersion.Should().Be(SiteExporter.FormatVersion);
        export.ExportedAt.Should().Be(DomainFixtures.Now.AddHours(1));
        export.Languages.Should().Equal(
            new LanguageExport("nl", "Nederlands", true, true), new LanguageExport("en", "English", false, true),
            new LanguageExport("de", "Deutsch", false, false));
        export.Globals.Should().BeEquivalentTo(new DocumentExport<GlobalsDocument>(
            globals.Draft, globals.Published, 1, DomainFixtures.Now, DomainFixtures.Editor));
        var exportedPage = export.Pages.Should().ContainSingle().Which;
        exportedPage.Should().BeEquivalentTo(new { page.Id, IsHome = false, SortOrder = 2 });
        exportedPage.Document.Draft.LocalizationFor("nl")!.Slug.Should().Be("over-ons");
        exportedPage.Document.Published!.LocalizationFor("nl")!.Slug.Should().Be("over");
        exportedPage.Document.Revision.Should().Be(2);
        export.Redirects.Should().Equal(new RedirectExport("/oud", "/over", Redirect.Temporary, true));
        export.Media.Should().ContainSingle().Which.Should().BeEquivalentTo(new MediaExport(
            image.Id, MediaKind.Image, "photo.jpg", "image/jpeg", 2048, 700, 350, 0.5, 0.5,
            new Dictionary<string, string> { ["nl"] = "Foto" },
            $"{Base}/images/{image.Id}/640.webp",
            [$"{Base}/images/{image.Id}/original.jpg", $"{Base}/images/{image.Id}/320.webp", $"{Base}/images/{image.Id}/640.webp"]));
    }

    [Fact]
    public async Task ExportAsync_Post_HasItsKindAndBlogPage()
    {
        var blog = _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "blog"))));
        var post = _site.Add(DomainFixtures.Post(blog, DomainFixtures.PostDocument(new DateOnly(2025, 1, 15), ("nl", "artikel"))));

        var export = await _site.Exporter.ExportAsync(CancellationToken.None);

        export.Pages.Should().BeEquivalentTo(
        [
            new { blog.Id, Kind = PageKind.Page, ParentId = (Guid?)null },
            new { post.Id, Kind = PageKind.Post, ParentId = (Guid?)blog.Id },
        ]);
        export.Pages.Single(page => page.Id == post.Id).Document.Draft.Post!.Date.Should().Be(new DateOnly(2025, 1, 15));
    }

    [Fact]
    public async Task ExportAsync_OfAnEmptySite_HasNoGlobals()
    {
        var export = await new InMemorySite().Exporter.ExportAsync(CancellationToken.None);

        export.Globals.Should().BeNull();
        export.Pages.Should().BeEmpty();
        export.Media.Should().BeEmpty();
    }

    [Fact]
    public async Task ExportAsync_OfAVideo_ListsItsFile()
    {
        var video = _site.Add(DomainFixtures.Video());

        var export = await _site.Exporter.ExportAsync(CancellationToken.None);

        export.Media.Single().Files.Should().Equal($"{Base}/videos/{video.Id}/clip.mp4");
    }
}
