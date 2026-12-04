using Brickhouse.Domain;
using Brickhouse.Domain.Media;
using JV.ResultUtilities;
using NetVips;

namespace Brickhouse.Infrastructure.Images;

/// <summary>
/// <see cref="IImageProcessor"/> on libvips. The image is decoded once, turned upright by its EXIF
/// orientation and converted to sRGB when it carries a colour profile; every output is then encoded
/// without metadata, so no camera, location or profile data reaches the public bucket.
/// </summary>
public sealed class NetVipsImageProcessor : IImageProcessor
{
    private const int OriginalQuality = 90;
    private const int VariantQuality = 80;

    /// <summary>
    /// The height bound handed to the thumbnailer, which otherwise fits into a width-by-width square;
    /// variants are sized by width alone.
    /// </summary>
    private const int UnboundedHeight = 10_000_000;

    private const string IccProfileField = "icc-profile-data";
    private const string SrgbProfile = "srgb";

    private static readonly Dictionary<MediaFileType, Func<Image, byte[]>> OriginalEncoders = new()
    {
        [MediaFileType.Jpeg] = image => image.JpegsaveBuffer(q: OriginalQuality, keep: Enums.ForeignKeep.None),
        [MediaFileType.Png] = image => image.PngsaveBuffer(keep: Enums.ForeignKeep.None),
        [MediaFileType.WebP] = image => image.WebpsaveBuffer(q: OriginalQuality, keep: Enums.ForeignKeep.None),
    };

    public Result<ProcessedImage> Process(ReadOnlyMemory<byte> content, MediaFileType fileType)
    {
        if (!OriginalEncoders.TryGetValue(fileType, out var encodeOriginal))
        {
            throw new ArgumentException($"{fileType.ContentType} is not an image type.", nameof(fileType));
        }

        try
        {
            using var image = DecodeUpright(content.Span);
            var variants = MediaWidths.For(image.Width).Select(width => RenderVariant(image, width)).ToList();
            return new ProcessedImage(image.Width, image.Height, encodeOriginal(image), variants);
        }
        catch (VipsException)
        {
            return Result.Error(ValidationKeys.Media.ImageUnreadable);
        }
    }

    /// <summary>
    /// Decodes, rotates and colour-converts once, into memory, for all the encodings that follow. An
    /// embedded profile is applied before metadata stripping drops it, so a Display P3 or Adobe RGB
    /// photo keeps its colours; an image without one is taken to be sRGB already.
    /// </summary>
    private static Image DecodeUpright(ReadOnlySpan<byte> content)
    {
        using var decoded = Image.NewFromBuffer(content, failOn: Enums.FailOn.Error);
        using var rotated = decoded.Autorot();
        if (!rotated.Contains(IccProfileField))
        {
            return rotated.CopyMemory();
        }

        using var srgb = rotated.IccTransform(SrgbProfile, embedded: true);
        return srgb.CopyMemory();
    }

    private static ImageVariant RenderVariant(Image image, int width)
    {
        using var resized = image.ThumbnailImage(width, height: UnboundedHeight, size: Enums.Size.Down);
        return new ImageVariant(width, resized.WebpsaveBuffer(q: VariantQuality, keep: Enums.ForeignKeep.None));
    }
}
