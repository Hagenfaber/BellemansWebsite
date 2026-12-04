using JV.ResultUtilities;

namespace Brickhouse.Domain.Media;

/// <summary>
/// Turns an uploaded image into what is stored: the original re-encoded in its own format after
/// auto-rotation with all metadata (EXIF, GPS, ICC) stripped, and a WebP variant per width
/// <see cref="MediaWidths.For"/> gives for the rotated width.
/// </summary>
public interface IImageProcessor
{
    /// <returns>The processed image, or <see cref="ValidationKeys.Media.ImageUnreadable"/> when it cannot be decoded.</returns>
    Result<ProcessedImage> Process(ReadOnlyMemory<byte> content, MediaFileType fileType);
}

/// <param name="Width">The width after auto-rotation.</param>
/// <param name="Height">The height after auto-rotation.</param>
/// <param name="Original">The original, rotated and stripped, in its own format.</param>
/// <param name="Variants">One WebP per width, narrowest first.</param>
public sealed record ProcessedImage(int Width, int Height, byte[] Original, IReadOnlyList<ImageVariant> Variants);

public sealed record ImageVariant(int Width, byte[] Content);
