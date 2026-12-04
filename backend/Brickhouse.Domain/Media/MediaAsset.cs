using Brickhouse.Domain.ContentModel;
using Brickhouse.Domain.Languages;
using Brickhouse.Domain.Publishing;
using JV.ResultUtilities;
using Shared.Domain;

namespace Brickhouse.Domain.Media;

/// <summary>
/// A file in the media library. The stored files never change: replacing a file means a new
/// asset, so its URLs can be cached forever. Only the name, focal point and alt texts are editable.
/// </summary>
public sealed class MediaAsset : Entity
{
    public const int FileNameMaxLength = 255;
    public const double DefaultFocal = 0.5;

    public MediaKind Kind { get; private set; }
    public string FileName { get; private set; } = string.Empty;
    public string ContentType { get; private set; } = string.Empty;
    public long Size { get; private set; }
    public int? Width { get; private set; }
    public int? Height { get; private set; }
    public double FocalX { get; private set; } = DefaultFocal;
    public double FocalY { get; private set; } = DefaultFocal;

    /// <summary>The widths of the WebP variants, narrowest first; empty for a video.</summary>
    public int[] Widths { get; private set; } = [];

    /// <summary>The default alt text per language code.</summary>
    public IReadOnlyDictionary<string, string> Alt { get; private set; } = new Dictionary<string, string>();

    /// <summary>The object key of the stored original (the image original or the video file).</summary>
    public string OriginalKey { get; private set; } = string.Empty;

    public DateTime CreatedAt { get; private set; }
    public string CreatedBy { get; private set; } = string.Empty;
    public DateTime? UpdatedAt { get; private set; }

    private MediaAsset()
    {
    }

    public static Result<MediaAsset> Create(MediaFile file, MediaDetails details, Edit edit)
    {
        var validation = Validate(details);
        if (validation.IsFailure)
        {
            return validation;
        }

        return new MediaAsset
        {
            Id = file.Id,
            Kind = file.Type.Kind,
            ContentType = file.Type.ContentType,
            Size = file.Size,
            Width = file.Width,
            Height = file.Height,
            Widths = [.. file.Widths],
            OriginalKey = file.OriginalKey,
            FileName = details.FileName.Trim(),
            FocalX = details.FocalX,
            FocalY = details.FocalY,
            Alt = Clean(details.Alt),
            CreatedAt = edit.At,
            CreatedBy = edit.User,
        };
    }

    public Result UpdateDetails(MediaDetails details, DateTime now)
    {
        var validation = Validate(details);
        if (validation.IsFailure)
        {
            return validation;
        }

        FileName = details.FileName.Trim();
        FocalX = details.FocalX;
        FocalY = details.FocalY;
        Alt = Clean(details.Alt);
        UpdatedAt = now;
        return Result.Ok();
    }

    /// <summary>Checks what an editor can set: name, focal point and alt texts.</summary>
    public static Result Validate(MediaDetails details)
    {
        if (string.IsNullOrWhiteSpace(details.FileName))
        {
            return Result.Error(ValidationKeys.Media.FileNameRequired);
        }

        if (details.FileName.Trim().Length > FileNameMaxLength)
        {
            return Result.Error(ValidationKeys.Media.FileNameTooLong, FileNameMaxLength);
        }

        if (!IsFraction(details.FocalX) || !IsFraction(details.FocalY))
        {
            return Result.Error(ValidationKeys.Media.FocalPointOutOfRange);
        }

        return ValidateAlt(details.Alt);
    }

    private static Result ValidateAlt(IReadOnlyDictionary<string, string?> alt)
    {
        if (alt.Keys.Any(code => !Language.IsValidCode(code)))
        {
            return Result.Error(ValidationKeys.Media.AltLanguageInvalid);
        }

        if (alt.Values.Any(text => text is { Length: > FieldKinds.AltMaxLength }))
        {
            return Result.Error(ValidationKeys.Media.AltTooLong, FieldKinds.AltMaxLength);
        }

        return Result.Ok();
    }

    private static bool IsFraction(double value) => value is >= 0 and <= 1 && !double.IsNaN(value);

    private static Dictionary<string, string> Clean(IReadOnlyDictionary<string, string?> alt) =>
        alt.Where(entry => !string.IsNullOrWhiteSpace(entry.Value))
            .ToDictionary(entry => entry.Key, entry => entry.Value!.Trim(), StringComparer.Ordinal);
}

/// <summary>What the stored file is: set once, when it is uploaded.</summary>
public sealed record MediaFile(
    Guid Id, MediaFileType Type, long Size, int? Width, int? Height, IReadOnlyList<int> Widths, string OriginalKey);

/// <summary>What an editor can change about a media file.</summary>
public sealed record MediaDetails(
    string FileName, double FocalX, double FocalY, IReadOnlyDictionary<string, string?> Alt);
