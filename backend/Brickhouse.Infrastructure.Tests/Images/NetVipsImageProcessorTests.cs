using AwesomeAssertions;
using Brickhouse.Domain;
using Brickhouse.Domain.Media;
using Brickhouse.Infrastructure.Images;
using NetVips;
using Shared.Domain;

namespace Brickhouse.Infrastructure.Tests.Images;

public class NetVipsImageProcessorTests
{
    private const string ExifField = "exif-data";
    private const string IccProfileField = "icc-profile-data";
    private const string OrientationField = "orientation";

    private readonly NetVipsImageProcessor _sut = new();

    [Fact]
    public void Process_Jpeg_KeepsSizeAndReencodesAsJpeg()
    {
        var processed = Process(TestImages.Jpeg(1000, 500), MediaFileType.Jpeg);

        processed.Width.Should().Be(1000);
        processed.Height.Should().Be(500);
        MediaFileType.Detect(processed.Original).Should().Be(MediaFileType.Jpeg);
        using var original = Image.NewFromBuffer(processed.Original);
        original.Width.Should().Be(1000);
        original.Height.Should().Be(500);
    }

    [Fact]
    public void Process_Jpeg_RendersAWebPVariantPerStandardWidthNarrowestFirst()
    {
        var processed = Process(TestImages.Jpeg(1000, 500), MediaFileType.Jpeg);

        processed.Variants.Select(variant => variant.Width).Should().Equal(320, 640, 960);
        foreach (var variant in processed.Variants)
        {
            MediaFileType.Detect(variant.Content).Should().Be(MediaFileType.WebP);
            using var decoded = Image.NewFromBuffer(variant.Content);
            decoded.Width.Should().Be(variant.Width);
            decoded.Height.Should().Be(variant.Width / 2);
        }
    }

    [Fact]
    public void Process_PortraitImage_SizesVariantsByWidthAlone()
    {
        var processed = Process(TestImages.Jpeg(700, 1400), MediaFileType.Jpeg);

        processed.Variants.Select(variant => variant.Width).Should().Equal(MediaWidths.For(700));
        using var widest = Image.NewFromBuffer(processed.Variants[^1].Content);
        widest.Width.Should().Be(640);
        widest.Height.Should().Be(1280);
    }

    [Fact]
    public void Process_ImageNarrowerThanTheSmallestWidth_KeepsOnlyTheOriginal()
    {
        var processed = Process(TestImages.Jpeg(200, 150), MediaFileType.Jpeg);

        processed.Variants.Should().BeEmpty();
        processed.Width.Should().Be(200);
        using var original = Image.NewFromBuffer(processed.Original);
        original.Width.Should().Be(200);
        original.Height.Should().Be(150);
    }

    [Fact]
    public void Process_SidewaysJpeg_RotatesUprightAndSwapsWidthAndHeight()
    {
        var processed = Process(TestImages.SidewaysJpeg(800, 400), MediaFileType.Jpeg);

        processed.Width.Should().Be(400);
        processed.Height.Should().Be(800);
        processed.Variants.Select(variant => variant.Width).Should().Equal(320);
        using var original = Image.NewFromBuffer(processed.Original);
        original.Width.Should().Be(400);
        original.Height.Should().Be(800);
    }

    [Fact]
    public void Process_SidewaysJpeg_StripsAllMetadataFromEveryOutput()
    {
        using (var input = Image.NewFromBuffer(TestImages.SidewaysJpeg(800, 400)))
        {
            input.Contains(ExifField).Should().BeTrue("the fixture must carry EXIF for this test to mean anything");
            ((int)input.Get(OrientationField)).Should().Be(6);
        }

        var processed = Process(TestImages.SidewaysJpeg(800, 400), MediaFileType.Jpeg);

        foreach (var content in processed.Variants.Select(variant => variant.Content).Prepend(processed.Original))
        {
            using var output = Image.NewFromBuffer(content);
            output.Contains(ExifField).Should().BeFalse();
            output.Contains(IccProfileField).Should().BeFalse();
            OrientationOf(output).Should().BeLessThanOrEqualTo(1);
        }
    }

    [Fact]
    public void Process_DisplayP3Jpeg_ConvertsToSrgbBeforeDroppingTheProfile()
    {
        var input = TestImages.DisplayP3Jpeg(400, 300);
        using (var p3 = Image.NewFromBuffer(input))
        {
            p3.Contains(IccProfileField).Should().BeTrue();
            p3.Getpoint(10, 10)[0].Should().NotBeApproximately(TestImages.Orange[0], 5, "P3 stores the colour differently");
        }

        var processed = Process(input, MediaFileType.Jpeg);

        using var original = Image.NewFromBuffer(processed.Original);
        original.Contains(IccProfileField).Should().BeFalse();
        var pixel = original.Getpoint(10, 10);
        for (var band = 0; band < TestImages.Orange.Length; band++)
        {
            pixel[band].Should().BeApproximately(TestImages.Orange[band], 4);
        }
    }

    [Fact]
    public void Process_TranslucentPng_KeepsPngAndTransparency()
    {
        var processed = Process(TestImages.TranslucentPng(400, 300), MediaFileType.Png);

        MediaFileType.Detect(processed.Original).Should().Be(MediaFileType.Png);
        using var original = Image.NewFromBuffer(processed.Original);
        original.HasAlpha().Should().BeTrue();
        original.Getpoint(5, 5)[3].Should().Be(128);
        using var variant = Image.NewFromBuffer(processed.Variants.Should().ContainSingle().Subject.Content);
        variant.HasAlpha().Should().BeTrue();
    }

    [Fact]
    public void Process_WebP_KeepsWebPAsTheOriginal()
    {
        var processed = Process(TestImages.WebP(1300, 650), MediaFileType.WebP);

        MediaFileType.Detect(processed.Original).Should().Be(MediaFileType.WebP);
        processed.Variants.Select(variant => variant.Width).Should().Equal(320, 640, 960, 1280);
    }

    [Theory]
    [InlineData(new byte[0])]
    [InlineData(new byte[] { 0x00, 0x01, 0x02, 0x03, 0x04, 0x05 })]
    [InlineData(new byte[] { 0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46 })]
    public void Process_UndecodableBytes_FailsWithImageUnreadable(byte[] content)
    {
        var result = _sut.Process(content, MediaFileType.Jpeg);

        result.HasError(ValidationKeys.Media.ImageUnreadable).Should().BeTrue();
    }

    [Fact]
    public void Process_TruncatedJpeg_FailsWithImageUnreadable()
    {
        var jpeg = TestImages.Jpeg(1000, 800);

        var result = _sut.Process(jpeg.AsMemory(0, jpeg.Length / 2), MediaFileType.Jpeg);

        result.HasError(ValidationKeys.Media.ImageUnreadable).Should().BeTrue();
    }

    [Fact]
    public void Process_VideoType_IsAProgrammingError()
    {
        var act = () => _sut.Process(TestImages.Jpeg(10, 10), MediaFileType.Mp4);

        act.Should().Throw<ArgumentException>().WithParameterName("fileType");
    }

    private ProcessedImage Process(byte[] content, MediaFileType fileType)
    {
        var result = _sut.Process(content, fileType);
        result.IsSuccessful.Should().BeTrue();
        return result.Value;
    }

    private static int OrientationOf(Image image) =>
        image.Contains(OrientationField) ? (int)image.Get(OrientationField) : 0;
}
