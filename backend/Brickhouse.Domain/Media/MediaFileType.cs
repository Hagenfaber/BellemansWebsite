namespace Brickhouse.Domain.Media;

/// <summary>
/// A file type the media library accepts, recognised by its leading bytes rather than its name or
/// the browser's content type: JPEG, PNG and WebP images, MP4 and WebM videos.
/// </summary>
public sealed class MediaFileType
{
    public const long MaxImageBytes = 20L * 1024 * 1024;
    public const long MaxVideoBytes = 100L * 1024 * 1024;

    /// <summary>How many leading bytes <see cref="Detect"/> needs.</summary>
    public const int SignatureLength = 12;

    public static readonly MediaFileType Jpeg = new(MediaKind.Image, "image/jpeg", "jpg");
    public static readonly MediaFileType Png = new(MediaKind.Image, "image/png", "png");
    public static readonly MediaFileType WebP = new(MediaKind.Image, "image/webp", "webp");
    public static readonly MediaFileType Mp4 = new(MediaKind.Video, "video/mp4", "mp4");
    public static readonly MediaFileType WebM = new(MediaKind.Video, "video/webm", "webm");

    private MediaFileType(MediaKind kind, string contentType, string extension)
    {
        Kind = kind;
        ContentType = contentType;
        Extension = extension;
    }

    public MediaKind Kind { get; }
    public string ContentType { get; }
    public string Extension { get; }
    public long MaxBytes => Kind == MediaKind.Image ? MaxImageBytes : MaxVideoBytes;

    /// <summary>The type the file's signature names, or null when it is none of the accepted ones.</summary>
    public static MediaFileType? Detect(ReadOnlySpan<byte> header)
    {
        if (header.StartsWith((ReadOnlySpan<byte>)[0xFF, 0xD8, 0xFF]))
        {
            return Jpeg;
        }

        if (header.StartsWith((ReadOnlySpan<byte>)[0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]))
        {
            return Png;
        }

        if (header.Length >= 12 && header[..4].SequenceEqual("RIFF"u8) && header[8..12].SequenceEqual("WEBP"u8))
        {
            return WebP;
        }

        if (header.Length >= 8 && header[4..8].SequenceEqual("ftyp"u8))
        {
            return Mp4;
        }

        return header.StartsWith((ReadOnlySpan<byte>)[0x1A, 0x45, 0xDF, 0xA3]) ? WebM : null;
    }
}
