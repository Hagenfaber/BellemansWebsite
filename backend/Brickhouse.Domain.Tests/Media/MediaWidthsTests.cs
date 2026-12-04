using AwesomeAssertions;
using Brickhouse.Domain.Media;

namespace Brickhouse.Domain.Tests.Media;

public class MediaWidthsTests
{
    [Theory]
    [InlineData(16, new int[0])]
    [InlineData(319, new int[0])]
    [InlineData(320, new[] { 320 })]
    [InlineData(1000, new[] { 320, 640, 960 })]
    [InlineData(1920, new[] { 320, 640, 960, 1280, 1920 })]
    [InlineData(6000, new[] { 320, 640, 960, 1280, 1920, 2560 })]
    public void For_IsEveryStandardWidthThatDoesNotUpscale(int originalWidth, int[] widths)
    {
        MediaWidths.For(originalWidth).Should().Equal(widths);
    }
}
