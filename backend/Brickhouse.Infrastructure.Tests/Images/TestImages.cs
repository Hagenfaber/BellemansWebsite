using NetVips;

namespace Brickhouse.Infrastructure.Tests.Images;

/// <summary>Encoded test images, drawn in code so no binary fixtures live in the repository.</summary>
internal static class TestImages
{
    public static readonly double[] Orange = [200, 100, 50];

    private const string OrientationField = "orientation";
    private const int RotatedClockwise = 6;

    /// <summary>A flat orange RGB image.</summary>
    public static Image Solid(int width, int height)
    {
        using var black = Image.Black(width, height, bands: 3);
        using var coloured = black + Orange;
        return coloured.Cast(Enums.BandFormat.Uchar).Copy(interpretation: Enums.Interpretation.Srgb);
    }

    public static byte[] Jpeg(int width, int height)
    {
        using var image = Solid(width, height);
        return image.JpegsaveBuffer();
    }

    /// <summary>
    /// A JPEG stored sideways, as a camera held upright writes it: pixels <paramref name="storedWidth"/>
    /// wide with EXIF orientation 6, so it displays rotated a quarter turn clockwise.
    /// </summary>
    public static byte[] SidewaysJpeg(int storedWidth, int storedHeight)
    {
        using var image = Solid(storedWidth, storedHeight);
        using var tagged = image.Mutate(mutable => mutable.Set(GValue.GIntType, OrientationField, RotatedClockwise));
        return tagged.JpegsaveBuffer(keep: Enums.ForeignKeep.All);
    }

    /// <summary>A JPEG whose pixels are in Display P3, with that profile embedded.</summary>
    public static byte[] DisplayP3Jpeg(int width, int height)
    {
        using var image = Solid(width, height);
        using var p3 = image.IccTransform("p3", inputProfile: "srgb");
        return p3.JpegsaveBuffer(q: 100, keep: Enums.ForeignKeep.All);
    }

    /// <summary>A half-transparent PNG.</summary>
    public static byte[] TranslucentPng(int width, int height)
    {
        using var image = Solid(width, height);
        using var alpha = Image.Black(width, height) + 128;
        using var withAlpha = image.Bandjoin(alpha.Cast(Enums.BandFormat.Uchar));
        return withAlpha.PngsaveBuffer();
    }

    public static byte[] WebP(int width, int height)
    {
        using var image = Solid(width, height);
        return image.WebpsaveBuffer();
    }
}
