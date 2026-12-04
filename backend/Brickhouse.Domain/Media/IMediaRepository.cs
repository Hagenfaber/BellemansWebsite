using Shared.Database;

namespace Brickhouse.Domain.Media;

public interface IMediaRepository : IBaseRepository<MediaAsset>
{
    /// <summary>The library, newest first, optionally of one kind and with the search text in the file name or an alt text.</summary>
    Task<List<MediaAsset>> SearchNonTrackingAsync(MediaKind? kind, string? search, CancellationToken cancellationToken);

    /// <summary>Every asset's kind by id, to check references in documents.</summary>
    Task<Dictionary<Guid, MediaKind>> ListKindsAsync(CancellationToken cancellationToken);
}
