namespace Brickhouse.Domain.Media;

/// <summary>
/// Where a media file's objects live in the bucket. Files are immutable: replacing one means a new
/// media id, so every key (and URL) can be cached forever.
/// </summary>
public static class MediaKeys
{
    private const string ImagesPrefix = "images";
    private const string VideosPrefix = "videos";

    public static string Folder(MediaKind kind, Guid mediaId) =>
        $"{(kind == MediaKind.Image ? ImagesPrefix : VideosPrefix)}/{mediaId}/";

    public static string ImageOriginal(Guid mediaId, string extension) => $"{ImagesPrefix}/{mediaId}/original.{extension}";

    public static string ImageVariant(Guid mediaId, int width) => $"{ImagesPrefix}/{mediaId}/{width}.webp";

    public static string Video(Guid mediaId, string fileName) => $"{VideosPrefix}/{mediaId}/{fileName}";
}
