namespace Brickhouse.Domain.Media;

/// <summary>
/// The object store the media files live in (RustFS or any S3-compatible store). Objects are
/// publicly readable through <c>Media:PublicBaseUrl</c>; only the Admin API writes.
/// </summary>
public interface IMediaStorage
{
    /// <summary>Stores an object, marked immutable for caches. Overwrites an existing key.</summary>
    Task PutAsync(string key, Stream content, string contentType, CancellationToken cancellationToken);

    Task<bool> ExistsAsync(string key, CancellationToken cancellationToken);

    /// <summary>Deletes every object whose key starts with <paramref name="prefix"/>.</summary>
    Task DeletePrefixAsync(string prefix, CancellationToken cancellationToken);
}
