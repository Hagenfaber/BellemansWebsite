using Brickhouse.Domain.Media;

namespace Brickhouse.Domain.Tests.Fixtures;

public sealed class InMemoryMediaRepository : InMemoryRepository<MediaAsset>, IMediaRepository
{
    public Task<List<MediaAsset>> SearchNonTrackingAsync(MediaKind? kind, string? search, CancellationToken cancellationToken) =>
        Task.FromResult(Items
            .Where(asset => kind is null || asset.Kind == kind)
            .Where(asset => search is null || asset.FileName.Contains(search, StringComparison.OrdinalIgnoreCase))
            .OrderByDescending(asset => asset.CreatedAt)
            .ToList());

    public Task<Dictionary<Guid, MediaKind>> ListKindsAsync(CancellationToken cancellationToken) =>
        Task.FromResult(Items.ToDictionary(asset => asset.Id, asset => asset.Kind));
}
