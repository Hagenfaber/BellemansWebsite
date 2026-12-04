using Shared.Database;
using Shared.Domain;

namespace Brickhouse.Domain.Tests.Fixtures;

/// <summary>
/// An <see cref="IBaseRepository{TEntity}"/> over a list. Lists are returned as copies, as a query
/// would; tracked and non-tracking reads return the same instances.
/// </summary>
public class InMemoryRepository<TEntity> : IBaseRepository<TEntity>
    where TEntity : Entity
{
    public List<TEntity> Items { get; } = [];

    public Task<TEntity?> GetAsync(Guid id, CancellationToken cancellationToken) =>
        Task.FromResult(Items.Find(entity => entity.Id == id));

    public Task<TEntity?> GetNonTrackingAsync(Guid id, CancellationToken cancellationToken) =>
        GetAsync(id, cancellationToken);

    public Task<List<TEntity>> GetAllAsync(CancellationToken cancellationToken) => Task.FromResult(Items.ToList());

    public Task<List<TEntity>> GetAllNonTrackingAsync(CancellationToken cancellationToken) => GetAllAsync(cancellationToken);

    public void Save(TEntity entity)
    {
        if (!Items.Contains(entity))
        {
            Items.Add(entity);
        }
    }

    public void Delete(TEntity entity) => Items.Remove(entity);
}
