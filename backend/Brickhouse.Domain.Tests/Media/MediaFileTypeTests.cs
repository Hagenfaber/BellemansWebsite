using AwesomeAssertions;
using Brickhouse.Domain.Media;

namespace Brickhouse.Domain.Tests.Media;

public class MediaFileTypeTests
{
    public static TheoryData<byte[], string> Signatures => new()
    {
        { [0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10], "image/jpeg" },
        { [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00], "image/png" },
        { [.. "RIFF"u8, 0x24, 0x00, 0x00, 0x00, .. "WEBP"u8], "image/webp" },
        { [0x00, 0x00, 0x00, 0x20, .. "ftypisom"u8], "video/mp4" },
        { [0x1A, 0x45, 0xDF, 0xA3, 0x01], "video/webm" },
    };

    public static TheoryData<byte[]> Unrecognised => new()
    {
        { [.. "GIF89a"u8] },
        { [.. "RIFF"u8, 0x24, 0x00, 0x00, 0x00, .. "WAVE"u8] },
        { [.. "RIFF"u8, 0x24, 0x00, 0x00] },
        { [0x00, 0x00, 0x00, 0x20, .. "fty"u8] },
        { [0xFF, 0xD8] },
        { [] },
        { [.. "<svg xmlns"u8] },
    };

    [Theory]
    [MemberData(nameof(Signatures))]
    public void Detect_RecognisesTheAcceptedTypesByTheirLeadingBytes(byte[] header, string contentType)
    {
        MediaFileType.Detect(header)!.ContentType.Should().Be(contentType);
    }

    [Theory]
    [MemberData(nameof(Unrecognised))]
    public void Detect_AnythingElse_IsNull(byte[] header)
    {
        MediaFileType.Detect(header).Should().BeNull();
    }

    [Fact]
    public void Types_DescribeTheirKindExtensionAndSizeLimit()
    {
        MediaFileType.Jpeg.Should().BeEquivalentTo(new { Kind = MediaKind.Image, Extension = "jpg", MaxBytes = 20L * 1024 * 1024 });
        MediaFileType.Png.Extension.Should().Be("png");
        MediaFileType.WebP.Extension.Should().Be("webp");
        MediaFileType.Mp4.Should().BeEquivalentTo(new { Kind = MediaKind.Video, Extension = "mp4", MaxBytes = 100L * 1024 * 1024 });
        MediaFileType.WebM.Should().BeEquivalentTo(new { Kind = MediaKind.Video, ContentType = "video/webm", Extension = "webm" });
    }
}
