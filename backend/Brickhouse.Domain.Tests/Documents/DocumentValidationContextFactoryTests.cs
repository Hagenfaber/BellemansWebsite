using AwesomeAssertions;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Tests.Fixtures;

namespace Brickhouse.Domain.Tests.Documents;

public class DocumentValidationContextFactoryTests
{
    [Fact]
    public async Task CreateAsync_ReadsTheLanguagesMediaAndPages()
    {
        var site = InMemorySite.WithLanguages();
        var image = site.Add(DomainFixtures.Image());
        var video = site.Add(DomainFixtures.Video());
        var page = site.Add(DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "over"), ("en", "about"))));
        page.SaveDraft(page.Revision, DomainFixtures.Document(("nl", "over-ons")), DomainFixtures.Edit());

        var context = await site.ContextAsync();

        context.DefaultLanguage.Should().Be("nl");
        context.LanguageCodes.Should().BeEquivalentTo(["nl", "en", "de"]);
        context.Media.Should().BeEquivalentTo(new Dictionary<Guid, MediaKind> { [image.Id] = MediaKind.Image, [video.Id] = MediaKind.Video });
        context.PageIds.Should().BeEquivalentTo([page.Id]);
        context.Slugs.Should().BeEquivalentTo(
        [
            new PageSlug(page.Id, "nl", "over-ons", IsPublishedRoute: false),
            new PageSlug(page.Id, "nl", "over", IsPublishedRoute: true),
            new PageSlug(page.Id, "en", "about", IsPublishedRoute: true),
        ]);
    }

    [Fact]
    public async Task CreateAsync_WithoutADefaultLanguage_HasAnEmptyDefault()
    {
        var context = await new InMemorySite().ContextAsync();

        context.DefaultLanguage.Should().BeEmpty();
        context.LanguageCodes.Should().BeEmpty();
        context.Slugs.Should().BeEmpty();
    }
}
