namespace Brickhouse.Infrastructure.Storage;

/// <summary>
/// The <c>Media:Storage</c> configuration section: where the S3-compatible object store (RustFS in
/// development) is and which credentials the Admin API writes with.
/// </summary>
public sealed class MediaStorageOptions
{
    public const string SectionName = "Media:Storage";

    /// <summary>The S3 endpoint, such as <c>http://localhost:9400</c>. Buckets are addressed by path.</summary>
    public string ServiceUrl { get; set; } = string.Empty;

    public string Bucket { get; set; } = string.Empty;

    public string AccessKey { get; set; } = string.Empty;

    public string SecretKey { get; set; } = string.Empty;

    /// <summary>The region requests are signed for. S3-compatible stores accept the AWS default.</summary>
    public string Region { get; set; } = "us-east-1";

    /// <summary>Whether the host creates the bucket and its public-read policy at startup.</summary>
    public bool EnsureBucket { get; set; }

    internal bool IsComplete =>
        !string.IsNullOrWhiteSpace(ServiceUrl)
        && !string.IsNullOrWhiteSpace(Bucket)
        && !string.IsNullOrWhiteSpace(AccessKey)
        && !string.IsNullOrWhiteSpace(SecretKey);
}
