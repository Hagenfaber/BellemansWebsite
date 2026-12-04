using Microsoft.EntityFrameworkCore;
using Shared.Domain;

namespace Shared.Database;

/// <summary>
/// The persistence operations every aggregate repository shares. Domain code depends on this
/// contract; the EF Core implementation is <see cref="BaseRepository{TEntity,TContext}"/>.
/// </summary>
/// <remarks>
/// <see cref="Save"/> and <see cref="Delete"/> only register the change with the scope's change
/// tracker. Nothing is written until the transaction middleware (or a startup job) saves the
/// context once, so a request that fails afterwards rolls back as a whole.
/// </remarks>
public interface IBaseRepository<TEntity>
    where TEntity : Entity
{
    Task<TEntity?> GetAsync(Guid id, CancellationToken cancellationToken);
    Task<TEntity?> GetNonTrackingAsync(Guid id, CancellationToken cancellationToken);
    Task<List<TEntity>> GetAllAsync(CancellationToken cancellationToken);
    Task<List<TEntity>> GetAllNonTrackingAsync(CancellationToken cancellationToken);
    void Save(TEntity entity);
    void Delete(TEntity entity);
}

public abstract class BaseRepository<TEntity, TContext>(ICustomDbContextFactory<TContext> dbContextFactory)
    : IBaseRepository<TEntity>
    where TEntity : Entity
    where TContext : DbContext
{
    /// <summary>
    /// The scope's DbContext. The factory caches the context it builds, so every repository in one
    /// scope shares one change tracker and the transaction middleware saves all of them at once.
    /// </summary>
    protected TContext Context => dbContextFactory.CreateDbContext();

    protected DbSet<TEntity> Set => Context.Set<TEntity>();

    /// <summary>
    /// The query tag every repository query carries (<c>.TagWith(Tag(nameof(Method)))</c>), so a
    /// slow statement in the Postgres log names the repository method that issued it.
    /// </summary>
    protected string Tag(string method) => $"{GetType().Name}.{method}";

    public Task<TEntity?> GetAsync(Guid id, CancellationToken cancellationToken) =>
        Set.TagWith(Tag(nameof(GetAsync)))
            .FirstOrDefaultAsync(entity => entity.Id == id, cancellationToken);

    public Task<TEntity?> GetNonTrackingAsync(Guid id, CancellationToken cancellationToken) =>
        Set.AsNoTracking()
            .TagWith(Tag(nameof(GetNonTrackingAsync)))
            .FirstOrDefaultAsync(entity => entity.Id == id, cancellationToken);

    public Task<List<TEntity>> GetAllAsync(CancellationToken cancellationToken) =>
        Set.TagWith(Tag(nameof(GetAllAsync)))
            .ToListAsync(cancellationToken);

    public Task<List<TEntity>> GetAllNonTrackingAsync(CancellationToken cancellationToken) =>
        Set.AsNoTracking()
            .TagWith(Tag(nameof(GetAllNonTrackingAsync)))
            .ToListAsync(cancellationToken);

    public void Save(TEntity entity)
    {
        if (!Set.Local.Contains(entity))
        {
            Set.Add(entity);
        }
    }

    public void Delete(TEntity entity) => Set.Remove(entity);
}
