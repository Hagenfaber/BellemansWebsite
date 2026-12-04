using Brickhouse.Domain.Languages;

namespace Brickhouse.Domain.Tests.Fixtures;

public sealed class InMemoryLanguageRepository : InMemoryRepository<Language>, ILanguageRepository
{
    public Task<Language?> GetByCodeAsync(string code, CancellationToken cancellationToken) =>
        Task.FromResult(Items.Find(language => language.Code == code));

    public Task<Language?> GetByCodeNonTrackingAsync(string code, CancellationToken cancellationToken) =>
        GetByCodeAsync(code, cancellationToken);

    public Task<Language?> GetDefaultNonTrackingAsync(CancellationToken cancellationToken) =>
        Task.FromResult(Items.Find(language => language.IsDefault));

    public Task<bool> ExistsByCodeAsync(string code, CancellationToken cancellationToken) =>
        Task.FromResult(Items.Exists(language => language.Code == code));

    public Task<List<Language>> ListNonTrackingAsync(CancellationToken cancellationToken) => Task.FromResult(Ordered(Items));

    public Task<List<Language>> ListPublishedNonTrackingAsync(CancellationToken cancellationToken) =>
        Task.FromResult(Ordered(Items.Where(language => language.IsPublished)));

    private static List<Language> Ordered(IEnumerable<Language> languages) =>
        [.. languages.OrderByDescending(language => language.IsDefault).ThenBy(language => language.Name, StringComparer.Ordinal)];
}
