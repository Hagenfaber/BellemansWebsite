using Microsoft.EntityFrameworkCore;

namespace Shared.Database;

/// <summary>
/// A scoped DbContext factory. Repositories and the transaction middleware resolve the context
/// through it instead of injecting the DbContext directly, as in c7-apps.
/// </summary>
public interface ICustomDbContextFactory<TDbContext> : IAsyncDisposable, IDisposable, IDbContextFactory<TDbContext>
    where TDbContext : DbContext
{
    /// <summary>Always creates a new DbContext, which the caller owns and disposes.</summary>
    TDbContext CreateNew();

    /// <summary>
    /// Returns the factory's cached DbContext, building it on first call. Every later call in the
    /// same scope returns that same instance.
    /// </summary>
    new TDbContext CreateDbContext();
}
