using Shared.Database;

namespace Brickhouse.Domain.Languages;

public interface ILanguageRepository : IBaseRepository<Language>
{
    Task<Language?> GetByCodeAsync(string code, CancellationToken cancellationToken);
    Task<Language?> GetByCodeNonTrackingAsync(string code, CancellationToken cancellationToken);
    Task<Language?> GetDefaultNonTrackingAsync(CancellationToken cancellationToken);
    Task<bool> ExistsByCodeAsync(string code, CancellationToken cancellationToken);

    /// <summary>Every language, the default first, then by name.</summary>
    Task<List<Language>> ListNonTrackingAsync(CancellationToken cancellationToken);

    /// <summary>The published languages, the default first, then by name.</summary>
    Task<List<Language>> ListPublishedNonTrackingAsync(CancellationToken cancellationToken);
}
