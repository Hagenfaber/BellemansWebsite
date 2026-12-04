using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using Brickhouse.Domain.Media;

namespace Brickhouse.Admin.Api.Controllers.Media.Models;

public class MediaResponse
{
    public required Guid Id { get; init; }
    public required MediaKind Kind { get; init; }
    public required string FileName { get; init; }
    public required string ContentType { get; init; }

    [Description("The stored original's size in bytes.")]
    public required long Size { get; init; }

    public int? Width { get; init; }
    public int? Height { get; init; }

    [Description("The focal point, 0–1 from the left.")]
    public required double FocalX { get; init; }

    [Description("The focal point, 0–1 from the top.")]
    public required double FocalY { get; init; }

    [Description("The widths of the WebP variants; empty for a video.")]
    public required IReadOnlyList<int> Widths { get; init; }

    [Description("The default alt text per language code.")]
    public required IReadOnlyDictionary<string, string> Alt { get; init; }

    [Description("The widest WebP variant of an image, or the video file.")]
    public required string Url { get; init; }

    public string? Srcset { get; init; }

    [Description("A small WebP (640 or narrower) for lists and pickers; null for a video.")]
    public string? ThumbnailUrl { get; init; }

    public required DateTime CreatedAt { get; init; }
    public required string CreatedBy { get; init; }

    [Description("Where the file is used: drafts, published documents and the globals.")]
    public required int UsageCount { get; init; }

    public static MediaResponse Map(MediaAsset asset, MediaUrls urls, int usageCount) => new()
    {
        Id = asset.Id,
        Kind = asset.Kind,
        FileName = asset.FileName,
        ContentType = asset.ContentType,
        Size = asset.Size,
        Width = asset.Width,
        Height = asset.Height,
        FocalX = asset.FocalX,
        FocalY = asset.FocalY,
        Widths = asset.Widths,
        Alt = asset.Alt,
        Url = urls.Primary(asset),
        Srcset = urls.Srcset(asset),
        ThumbnailUrl = urls.Thumbnail(asset),
        CreatedAt = asset.CreatedAt,
        CreatedBy = asset.CreatedBy,
        UsageCount = usageCount,
    };
}

public class MediaDetailResponse : MediaResponse
{
    public required IReadOnlyList<MediaUsageResponse> Usages { get; init; }

    public static MediaDetailResponse Map(MediaAsset asset, MediaUrls urls, IReadOnlyList<MediaUsage> usages)
    {
        var response = MediaResponse.Map(asset, urls, usages.Count);
        return new MediaDetailResponse
        {
            Id = response.Id,
            Kind = response.Kind,
            FileName = response.FileName,
            ContentType = response.ContentType,
            Size = response.Size,
            Width = response.Width,
            Height = response.Height,
            FocalX = response.FocalX,
            FocalY = response.FocalY,
            Widths = response.Widths,
            Alt = response.Alt,
            Url = response.Url,
            Srcset = response.Srcset,
            ThumbnailUrl = response.ThumbnailUrl,
            CreatedAt = response.CreatedAt,
            CreatedBy = response.CreatedBy,
            UsageCount = response.UsageCount,
            Usages = [.. usages.Select(MediaUsageResponse.Map)],
        };
    }
}

public class MediaUsageResponse
{
    [Description("page or globals.")]
    public required string TargetType { get; init; }

    public Guid? TargetId { get; init; }
    public required string TargetLabel { get; init; }
    public Guid? SectionId { get; init; }
    public string? SectionLabel { get; init; }

    [Description("The field, such as image, videos.video or ogImage.")]
    public required string Field { get; init; }

    [Description("draft or published.")]
    public required string Document { get; init; }

    public static MediaUsageResponse Map(MediaUsage usage) => new()
    {
        TargetType = usage.TargetType,
        TargetId = usage.TargetId,
        TargetLabel = usage.TargetLabel,
        SectionId = usage.SectionId,
        SectionLabel = usage.SectionLabel,
        Field = usage.Field,
        Document = usage.Document,
    };
}

public class UpdateMediaRequest
{
    [Required]
    public required string FileName { get; init; }

    public required double FocalX { get; init; }
    public required double FocalY { get; init; }

    [Description("The default alt text per language code; an empty text removes it.")]
    public IReadOnlyDictionary<string, string?> Alt { get; init; } = new Dictionary<string, string?>();
}
