using AwesomeAssertions;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Tests.Fixtures;
using Microsoft.Extensions.Options;

namespace Brickhouse.Domain.Tests.Media;

public class MediaUrlsTests
{
    private const string Base = InMemorySite.MediaBaseUrl;
    private readonly MediaUrls _urls = new(Options.Create(new MediaOptions { PublicBaseUrl = Base + "/" }));

    [Fact]
    public void For_JoinsTheBaseUrlAndTheKeyWithOneSlash()
    {
        _urls.For("images/x/640.webp").Should().Be($"{Base}/images/x/640.webp");
        new MediaUrls(Options.Create(new MediaOptions { PublicBaseUrl = Base })).For("a").Should().Be($"{Base}/a");
    }

    [Fact]
    public void Primary_OfAnImageWithVariants_IsTheWidestWebP()
    {
        var image = DomainFixtures.Image(width: 1000);

        _urls.Primary(image).Should().Be($"{Base}/images/{image.Id}/960.webp");
    }

    [Fact]
    public void Primary_OfAnImageWithoutVariants_IsTheOriginal()
    {
        var logo = DomainFixtures.Image(width: 200);

        _urls.Primary(logo).Should().Be($"{Base}/images/{logo.Id}/original.jpg");
    }

    [Fact]
    public void Primary_OfAVideo_IsTheFile()
    {
        var video = DomainFixtures.Video();

        _urls.Primary(video).Should().Be($"{Base}/videos/{video.Id}/clip.mp4");
    }

    [Fact]
    public void Srcset_ListsEveryVariantWithItsWidth()
    {
        var image = DomainFixtures.Image(width: 700);

        _urls.Srcset(image).Should().Be($"{Base}/images/{image.Id}/320.webp 320w, {Base}/images/{image.Id}/640.webp 640w");
    }

    [Fact]
    public void Srcset_WithoutVariantsOrForAVideo_IsNull()
    {
        _urls.Srcset(DomainFixtures.Image(width: 200)).Should().BeNull();
        _urls.Srcset(DomainFixtures.Video()).Should().BeNull();
    }

    [Theory]
    [InlineData(2000, 640)]
    [InlineData(500, 320)]
    public void Thumbnail_Is640WideWhenThereIsOneElseTheNarrowest(int width, int thumbnailWidth)
    {
        var image = DomainFixtures.Image(width: width);

        _urls.Thumbnail(image).Should().Be($"{Base}/images/{image.Id}/{thumbnailWidth}.webp");
    }

    [Fact]
    public void Thumbnail_WithoutVariantsOrForAVideo_IsNull()
    {
        _urls.Thumbnail(DomainFixtures.Image(width: 100)).Should().BeNull();
        _urls.Thumbnail(DomainFixtures.Video()).Should().BeNull();
    }
}
