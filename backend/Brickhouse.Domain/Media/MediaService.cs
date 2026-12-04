using Brickhouse.Domain.Activity;
using Brickhouse.Domain.Publishing;
using JV.ResultUtilities;

namespace Brickhouse.Domain.Media;

/// <param name="Content">The uploaded bytes.</param>
/// <param name="FileName">The name the editor's file had.</param>
/// <param name="Alt">Default alt texts per language code.</param>
public sealed record MediaUpload(ReadOnlyMemory<byte> Content, string FileName, IReadOnlyDictionary<string, string?> Alt);

/// <summary>
/// The media library: uploading (type check, processing, storage), editing details and deleting
/// files nothing uses any more.
/// </summary>
public sealed class MediaService(
    IMediaRepository repository,
    IMediaStorage storage,
    IImageProcessor imageProcessor,
    MediaUsageFinder usageFinder,
    ActivityLog activity)
{
    private const int BytesPerMegabyte = 1024 * 1024;

    public Task<Result<MediaAsset>> UploadAsync(MediaUpload upload, Edit edit, CancellationToken cancellationToken) =>
        ImportAsync(Guid.CreateVersion7(), upload, new Focal(MediaAsset.DefaultFocal, MediaAsset.DefaultFocal), edit, cancellationToken);

    /// <summary>Stores a file under a given id (the seeder keeps the ids its documents refer to).</summary>
    public async Task<Result<MediaAsset>> ImportAsync(
        Guid id, MediaUpload upload, Focal focal, Edit edit, CancellationToken cancellationToken)
    {
        var (checkedType, fileType) = CheckFile(upload.Content);
        if (checkedType.IsFailure)
        {
            return checkedType;
        }

        var details = new MediaDetails(upload.FileName, focal.X, focal.Y, upload.Alt);
        var validDetails = MediaAsset.Validate(details);
        if (validDetails.IsFailure)
        {
            return validDetails;
        }

        var (stored, file) = await StoreAsync(id, fileType, upload, cancellationToken);
        if (stored.IsFailure)
        {
            return stored;
        }

        var (created, asset) = MediaAsset.Create(file, details, edit);
        if (created.IsFailure)
        {
            return created;
        }

        repository.Save(asset);
        activity.Record(ActivityActions.MediaUploaded, Target(asset), edit);
        return asset;
    }

    /// <summary>Stores the files again for an asset whose objects are missing (an emptied bucket).</summary>
    public async Task<Result> RestoreFilesAsync(MediaAsset asset, ReadOnlyMemory<byte> content, CancellationToken cancellationToken)
    {
        var (checkedType, fileType) = CheckFile(content);
        if (checkedType.IsFailure)
        {
            return checkedType;
        }

        var upload = new MediaUpload(content, asset.FileName, asset.Alt.ToDictionary(entry => entry.Key, entry => (string?)entry.Value));
        var (stored, _) = await StoreAsync(asset.Id, fileType, upload, cancellationToken);
        return stored.IsFailure ? stored : Result.Ok();
    }

    public async Task<Result<MediaAsset>> UpdateAsync(Guid id, MediaDetails details, Edit edit, CancellationToken cancellationToken)
    {
        var asset = await repository.GetAsync(id, cancellationToken);
        if (asset is null)
        {
            return Result.Error(ValidationKeys.Media.NotFound, id);
        }

        var updated = asset.UpdateDetails(details, edit.At);
        if (updated.IsFailure)
        {
            return updated;
        }

        activity.Record(ActivityActions.MediaUpdated, Target(asset), edit);
        return asset;
    }

    /// <summary>Deletes the asset and its files, unless a draft, a published document or the globals use it.</summary>
    public async Task<Result<MediaDeletion>> DeleteAsync(Guid id, Edit edit, CancellationToken cancellationToken)
    {
        var asset = await repository.GetAsync(id, cancellationToken);
        if (asset is null)
        {
            return Result.Error(ValidationKeys.Media.NotFound, id);
        }

        var usages = await usageFinder.FindAsync(id, cancellationToken);
        if (usages.Count > 0)
        {
            return new MediaDeletion(Deleted: false, usages);
        }

        repository.Delete(asset);
        await storage.DeletePrefixAsync(MediaKeys.Folder(asset.Kind, asset.Id), cancellationToken);
        activity.Record(ActivityActions.MediaDeleted, Target(asset), edit);
        return new MediaDeletion(Deleted: true, usages);
    }

    public static ActivityTarget Target(MediaAsset asset) => new(ActivityTargets.Media, asset.Id, asset.FileName);

    private static Result<MediaFileType> CheckFile(ReadOnlyMemory<byte> content)
    {
        if (content.Length == 0)
        {
            return Result.Error(ValidationKeys.Media.FileRequired);
        }

        var header = content.Span[..Math.Min(content.Length, MediaFileType.SignatureLength)];
        var fileType = MediaFileType.Detect(header);
        if (fileType is null)
        {
            return Result.Error(ValidationKeys.Media.UnsupportedType);
        }

        if (content.Length > fileType.MaxBytes)
        {
            return Result.Error(ValidationKeys.Media.TooLarge, (int)(fileType.MaxBytes / BytesPerMegabyte));
        }

        return fileType;
    }

    private async Task<Result<MediaFile>> StoreAsync(
        Guid id, MediaFileType fileType, MediaUpload upload, CancellationToken cancellationToken)
    {
        if (fileType.Kind == MediaKind.Video)
        {
            var key = MediaKeys.Video(id, MediaFileNames.ForStorage(upload.FileName, fileType.Extension));
            await PutAsync(key, upload.Content.ToArray(), fileType.ContentType, cancellationToken);
            return new MediaFile(id, fileType, upload.Content.Length, null, null, [], key);
        }

        return await StoreImageAsync(id, fileType, upload.Content, cancellationToken);
    }

    private async Task<Result<MediaFile>> StoreImageAsync(
        Guid id, MediaFileType fileType, ReadOnlyMemory<byte> content, CancellationToken cancellationToken)
    {
        var (processed, image) = imageProcessor.Process(content, fileType);
        if (processed.IsFailure)
        {
            return processed;
        }

        var originalKey = MediaKeys.ImageOriginal(id, fileType.Extension);
        await PutAsync(originalKey, image.Original, fileType.ContentType, cancellationToken);
        foreach (var variant in image.Variants)
        {
            await PutAsync(MediaKeys.ImageVariant(id, variant.Width), variant.Content, MediaFileType.WebP.ContentType, cancellationToken);
        }

        var widths = image.Variants.Select(variant => variant.Width).ToList();
        return new MediaFile(id, fileType, image.Original.Length, image.Width, image.Height, widths, originalKey);
    }

    private async Task PutAsync(string key, byte[] content, string contentType, CancellationToken cancellationToken)
    {
        using var stream = new MemoryStream(content, writable: false);
        await storage.PutAsync(key, stream, contentType, cancellationToken);
    }
}

/// <summary>Whether the asset was deleted, and if not, where it is still used.</summary>
public sealed record MediaDeletion(bool Deleted, IReadOnlyList<MediaUsage> Usages);

/// <summary>A focal point: the part of an image to keep in view when it is cropped, 0–1 from the left and top.</summary>
public sealed record Focal(double X, double Y);
