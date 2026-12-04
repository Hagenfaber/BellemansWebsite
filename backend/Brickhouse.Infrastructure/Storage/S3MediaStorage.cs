using System.Net;
using Amazon.S3;
using Amazon.S3.Model;
using Brickhouse.Domain.Media;
using Microsoft.Extensions.Options;

namespace Brickhouse.Infrastructure.Storage;

/// <summary>
/// <see cref="IMediaStorage"/> over any S3-compatible store. Every object is written once under a key
/// that changes whenever the file does, so caches may keep it forever.
/// </summary>
public sealed class S3MediaStorage(IAmazonS3 client, IOptions<MediaStorageOptions> options) : IMediaStorage
{
    public const string ImmutableCacheControl = "public, max-age=31536000, immutable";

    /// <summary>The most keys one DeleteObjects request accepts.</summary>
    private const int DeleteBatchSize = 1000;

    private const int SpoolBufferSize = 81920;

    private readonly string _bucket = options.Value.Bucket;

    public async Task PutAsync(string key, Stream content, string contentType, CancellationToken cancellationToken)
    {
        if (content.CanSeek)
        {
            await UploadAsync(key, content, contentType, cancellationToken);
            return;
        }

        await using var spooled = await SpoolAsync(content, cancellationToken);
        await UploadAsync(key, spooled, contentType, cancellationToken);
    }

    public async Task<bool> ExistsAsync(string key, CancellationToken cancellationToken)
    {
        try
        {
            await client.GetObjectMetadataAsync(_bucket, key, cancellationToken);
            return true;
        }
        catch (AmazonS3Exception exception) when (exception.StatusCode == HttpStatusCode.NotFound)
        {
            return false;
        }
    }

    public async Task DeletePrefixAsync(string prefix, CancellationToken cancellationToken)
    {
        var keys = await ListKeysAsync(prefix, cancellationToken);
        foreach (var batch in keys.Chunk(DeleteBatchSize))
        {
            await DeleteBatchAsync(batch, cancellationToken);
        }
    }

    private async Task UploadAsync(string key, Stream content, string contentType, CancellationToken cancellationToken)
    {
        var request = new PutObjectRequest
        {
            BucketName = _bucket,
            Key = key,
            InputStream = content,
            ContentType = contentType,
            AutoCloseStream = false,
        };
        request.Headers.CacheControl = ImmutableCacheControl;

        await client.PutObjectAsync(request, cancellationToken);
    }

    /// <summary>
    /// The SDK signs the length of what it uploads, so a forward-only stream (a raw request body) is
    /// copied to a temporary file first, deleted again when the upload is done.
    /// </summary>
    private static async Task<FileStream> SpoolAsync(Stream content, CancellationToken cancellationToken)
    {
        var file = new FileStream(
            Path.Combine(Path.GetTempPath(), Path.GetRandomFileName()), FileMode.CreateNew, FileAccess.ReadWrite,
            FileShare.None, SpoolBufferSize, FileOptions.Asynchronous | FileOptions.DeleteOnClose);
        try
        {
            await content.CopyToAsync(file, cancellationToken);
            file.Position = 0;
            return file;
        }
        catch
        {
            await file.DisposeAsync();
            throw;
        }
    }

    /// <summary>Lists first and deletes afterwards, so deleting never disturbs the listing's pages.</summary>
    private async Task<List<string>> ListKeysAsync(string prefix, CancellationToken cancellationToken)
    {
        var request = new ListObjectsV2Request { BucketName = _bucket, Prefix = prefix };
        var keys = new List<string>();
        await foreach (var page in client.Paginators.ListObjectsV2(request).Responses.WithCancellation(cancellationToken))
        {
            keys.AddRange(page.S3Objects?.Select(s3Object => s3Object.Key) ?? []);
        }

        return keys;
    }

    private async Task DeleteBatchAsync(string[] keys, CancellationToken cancellationToken)
    {
        var request = new DeleteObjectsRequest
        {
            BucketName = _bucket,
            Objects = keys.Select(key => new KeyVersion { Key = key }).ToList(),
            Quiet = true,
        };

        var response = await client.DeleteObjectsAsync(request, cancellationToken);
        if (response.DeleteErrors is { Count: > 0 } errors)
        {
            throw new AmazonS3Exception(
                $"Could not delete {errors.Count} of {keys.Length} objects; the first, {errors[0].Key}, failed with {errors[0].Code}.");
        }
    }
}
