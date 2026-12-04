using Microsoft.Extensions.Options;

namespace Brickhouse.Domain.Media;

/// <summary>The public URLs of a media file's stored objects.</summary>
public sealed class MediaUrls(IOptions<MediaOptions> options)
{
    private const int PreferredThumbnailWidth = 640;

    public string For(string key) => $"{options.Value.PublicBaseUrl.TrimEnd('/')}/{key}";

    /// <summary>The widest WebP variant for an image (the fallback <c>src</c>), the file itself for a video.</summary>
    public string Primary(MediaAsset asset) =>
        asset.Kind == MediaKind.Image && asset.Widths.Length > 0
            ? For(MediaKeys.ImageVariant(asset.Id, asset.Widths[^1]))
            : For(asset.OriginalKey);

    /// <summary>Every WebP variant as a <c>srcset</c>, such as <c>…/320.webp 320w, …/640.webp 640w</c>; null for a video.</summary>
    public string? Srcset(MediaAsset asset)
    {
        if (asset.Kind != MediaKind.Image || asset.Widths.Length == 0)
        {
            return null;
        }

        return string.Join(", ", asset.Widths.Select(width => $"{For(MediaKeys.ImageVariant(asset.Id, width))} {width}w"));
    }

    /// <summary>A small WebP for pickers and lists: 640 wide when there is one, else the narrowest.</summary>
    public string? Thumbnail(MediaAsset asset)
    {
        if (asset.Kind != MediaKind.Image || asset.Widths.Length == 0)
        {
            return null;
        }

        var width = asset.Widths.Contains(PreferredThumbnailWidth) ? PreferredThumbnailWidth : asset.Widths[0];
        return For(MediaKeys.ImageVariant(asset.Id, width));
    }
}
