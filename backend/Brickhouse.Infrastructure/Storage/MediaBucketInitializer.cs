using System.Net;
using Amazon.S3;
using Amazon.S3.Model;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Brickhouse.Infrastructure.Storage;

/// <summary>
/// Creates the media bucket when it is missing and makes its objects publicly readable, which is how
/// the public site serves media. Anonymous callers may only get objects: not list, write or delete.
/// </summary>
public sealed class MediaBucketInitializer(
    IAmazonS3 client, IOptions<MediaStorageOptions> options, ILogger<MediaBucketInitializer> logger)
{
    private readonly string _bucket = options.Value.Bucket;

    /// <summary>Idempotent: an existing bucket is kept and its policy rewritten to the same content.</summary>
    public async Task EnsureBucketAsync(CancellationToken cancellationToken)
    {
        await CreateBucketIfMissingAsync(cancellationToken);

        await client.PutBucketPolicyAsync(
            new PutBucketPolicyRequest { BucketName = _bucket, Policy = PublicReadPolicy(_bucket) }, cancellationToken);
        logger.LogInformation("Media bucket {Bucket} allows anonymous reads of its objects.", _bucket);
    }

    /// <summary>The policy that lets anyone get, and only get, an object in <paramref name="bucket"/>.</summary>
    public static string PublicReadPolicy(string bucket) =>
        $$"""
          {"Version":"2012-10-17","Statement":[{"Sid":"PublicReadObjects","Effect":"Allow","Principal":{"AWS":["*"]},"Action":["s3:GetObject"],"Resource":["arn:aws:s3:::{{bucket}}/*"]}]}
          """;

    /// <summary>
    /// Checks before creating: RustFS, like AWS in us-east-1, answers a create of a bucket the caller
    /// already owns with success, so the create alone would not tell whether anything was made.
    /// </summary>
    private async Task CreateBucketIfMissingAsync(CancellationToken cancellationToken)
    {
        if (await BucketExistsAsync(cancellationToken))
        {
            logger.LogInformation("Media bucket {Bucket} already exists.", _bucket);
            return;
        }

        await client.PutBucketAsync(new PutBucketRequest { BucketName = _bucket }, cancellationToken);
        logger.LogInformation("Created media bucket {Bucket}.", _bucket);
    }

    private async Task<bool> BucketExistsAsync(CancellationToken cancellationToken)
    {
        try
        {
            await client.HeadBucketAsync(new HeadBucketRequest { BucketName = _bucket }, cancellationToken);
            return true;
        }
        catch (AmazonS3Exception exception) when (exception.StatusCode == HttpStatusCode.NotFound)
        {
            return false;
        }
    }
}
