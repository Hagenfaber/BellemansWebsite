namespace Brickhouse.Domain.Media;

/// <summary>The WebP widths an image is rendered at for <c>srcset</c>.</summary>
public static class MediaWidths
{
    public static readonly IReadOnlyList<int> Standard = [320, 640, 960, 1280, 1920, 2560];

    /// <summary>
    /// The standard widths that do not exceed the original, never upscaling. An image narrower than the
    /// smallest standard width (a logo, a pattern tile) gets no variant: the original is served as it is.
    /// </summary>
    public static IReadOnlyList<int> For(int originalWidth) =>
        [.. Standard.Where(width => width <= originalWidth)];
}
