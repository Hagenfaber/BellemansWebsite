using Brickhouse.Domain.Media;
using JV.ResultUtilities;

namespace Brickhouse.Domain.Tests.Fixtures;

/// <summary>
/// "Processes" an image without decoding it: the original comes back as it is, with a one-byte WebP
/// per width <see cref="MediaWidths.For"/> gives for <see cref="Width"/>.
/// </summary>
public sealed class FakeImageProcessor : IImageProcessor
{
    public int Width { get; set; } = 1000;

    public int Height { get; set; } = 750;

    /// <summary>When set, every image is refused as <see cref="ValidationKeys.Media.ImageUnreadable"/>.</summary>
    public bool Unreadable { get; set; }

    public int Calls { get; private set; }

    public Result<ProcessedImage> Process(ReadOnlyMemory<byte> content, MediaFileType fileType)
    {
        Calls++;
        if (Unreadable)
        {
            return Result.Error(ValidationKeys.Media.ImageUnreadable);
        }

        var variants = MediaWidths.For(Width).Select(width => new ImageVariant(width, [(byte)(width % 256)])).ToList();
        return new ProcessedImage(Width, Height, content.ToArray(), variants);
    }
}
