using AwesomeAssertions;
using Brickhouse.Domain.Media;

namespace Brickhouse.Domain.Tests.Media;

public class MediaKeysTests
{
    private static readonly Guid Id = Guid.Parse("01938a00-0000-7000-8000-000000000001");

    [Fact]
    public void Keys_LiveInOneFolderPerFile()
    {
        MediaKeys.Folder(MediaKind.Image, Id).Should().Be($"images/{Id}/");
        MediaKeys.Folder(MediaKind.Video, Id).Should().Be($"videos/{Id}/");
        MediaKeys.ImageOriginal(Id, "png").Should().Be($"images/{Id}/original.png");
        MediaKeys.ImageVariant(Id, 640).Should().Be($"images/{Id}/640.webp");
        MediaKeys.Video(Id, "clip.mp4").Should().Be($"videos/{Id}/clip.mp4");
    }
}
