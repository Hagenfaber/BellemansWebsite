using AwesomeAssertions;
using Brickhouse.Domain.Media;

namespace Brickhouse.Domain.Tests.Media;

public class MediaFileNamesTests
{
    [Theory]
    [InlineData("clip.mp4", "mp4", "clip.mp4")]
    [InlineData("Mijn Video (1).MOV", "mp4", "mijn-video-1.mp4")]
    [InlineData("drone_shot-2.webm", "webm", "drone_shot-2.webm")]
    [InlineData("été à Gent.mp4", "mp4", "t-gent.mp4")]
    [InlineData("!!!.mp4", "mp4", "file.mp4")]
    [InlineData("", "webm", "file.webm")]
    [InlineData("../../etc/passwd", "mp4", "passwd.mp4")]
    public void ForStorage_IsASafeLowercaseName(string fileName, string extension, string expected)
    {
        MediaFileNames.ForStorage(fileName, extension).Should().Be(expected);
    }

    [Fact]
    public void ForStorage_OfALongName_IsCutWithoutATrailingHyphen()
    {
        var name = MediaFileNames.ForStorage(new string('a', 79) + " " + new string('b', 30) + ".mp4", "mp4");

        name.Should().Be(new string('a', 79) + ".mp4");
    }
}
