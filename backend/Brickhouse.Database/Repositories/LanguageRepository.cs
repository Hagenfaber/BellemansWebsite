using Brickhouse.Domain.Languages;
using Microsoft.EntityFrameworkCore;
using Shared.Database;

namespace Brickhouse.Database.Repositories;

public class LanguageRepository(ICustomDbContextFactory<BrickhouseDbContext> dbContextFactory)
    : BaseRepository<Language, BrickhouseDbContext>(dbContextFactory), ILanguageRepository
{
    public Task<Language?> GetByCodeAsync(string code, CancellationToken cancellationToken) =>
        Set.TagWith(Tag(nameof(GetByCodeAsync)))
            .FirstOrDefaultAsync(language => language.Code == code, cancellationToken);

    public Task<Language?> GetByCodeNonTrackingAsync(string code, CancellationToken cancellationToken) =>
        Set.AsNoTracking()
            .TagWith(Tag(nameof(GetByCodeNonTrackingAsync)))
            .FirstOrDefaultAsync(language => language.Code == code, cancellationToken);

    public Task<Language?> GetDefaultNonTrackingAsync(CancellationToken cancellationToken) =>
        Set.AsNoTracking()
            .TagWith(Tag(nameof(GetDefaultNonTrackingAsync)))
            .FirstOrDefaultAsync(language => language.IsDefault, cancellationToken);

    public Task<bool> ExistsByCodeAsync(string code, CancellationToken cancellationToken) =>
        Set.TagWith(Tag(nameof(ExistsByCodeAsync)))
            .AnyAsync(language => language.Code == code, cancellationToken);

    public Task<List<Language>> ListNonTrackingAsync(CancellationToken cancellationToken) =>
        DefaultFirst(Set.AsNoTracking().TagWith(Tag(nameof(ListNonTrackingAsync))))
            .ToListAsync(cancellationToken);

    public Task<List<Language>> ListPublishedNonTrackingAsync(CancellationToken cancellationToken) =>
        DefaultFirst(Set.AsNoTracking()
                .TagWith(Tag(nameof(ListPublishedNonTrackingAsync)))
                .Where(language => language.IsPublished))
            .ToListAsync(cancellationToken);

    private static IQueryable<Language> DefaultFirst(IQueryable<Language> languages) =>
        languages
            .OrderByDescending(language => language.IsDefault)
            .ThenBy(language => language.Name)
            .ThenBy(language => language.Code);
}
