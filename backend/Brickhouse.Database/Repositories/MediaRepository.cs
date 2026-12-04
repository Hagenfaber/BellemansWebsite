using Brickhouse.Domain.Media;
using Microsoft.EntityFrameworkCore;
using Shared.Database;

namespace Brickhouse.Database.Repositories;

public class MediaRepository(ICustomDbContextFactory<BrickhouseDbContext> dbContextFactory)
    : BaseRepository<MediaAsset, BrickhouseDbContext>(dbContextFactory), IMediaRepository
{
    public async Task<List<MediaAsset>> SearchNonTrackingAsync(MediaKind? kind, string? search, CancellationToken cancellationToken)
    {
        var assets = await Set.AsNoTracking()
            .TagWith(Tag(nameof(SearchNonTrackingAsync)))
            .Where(asset => kind == null || asset.Kind == kind)
            .OrderByDescending(asset => asset.CreatedAt)
            .ToListAsync(cancellationToken);

        // The alt texts are jsonb; the library is small, so the text search runs in memory.
        return string.IsNullOrWhiteSpace(search) ? assets : [.. assets.Where(asset => Matches(asset, search.Trim()))];
    }

    public Task<Dictionary<Guid, MediaKind>> ListKindsAsync(CancellationToken cancellationToken) =>
        Set.AsNoTracking()
            .TagWith(Tag(nameof(ListKindsAsync)))
            .ToDictionaryAsync(asset => asset.Id, asset => asset.Kind, cancellationToken);

    private static bool Matches(MediaAsset asset, string search) =>
        asset.FileName.Contains(search, StringComparison.OrdinalIgnoreCase)
        || asset.Alt.Values.Any(alt => alt.Contains(search, StringComparison.OrdinalIgnoreCase));
}
