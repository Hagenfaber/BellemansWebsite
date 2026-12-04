using Microsoft.EntityFrameworkCore;
using Npgsql.EntityFrameworkCore.PostgreSQL.Infrastructure;
using Shared.Database.Configuration;

namespace Shared.Database;

/// <summary>
/// Connection-string-based DbContext factory: Npgsql, the pinned Postgres version, the migrations
/// assembly, snake_case and optional query logging. Subclasses only say how to construct the context.
/// </summary>
public abstract class BaseDbContextFactory<TDbContext>(BaseDatabaseSettings settings, string connectionString)
    : ICustomDbContextFactory<TDbContext>
    where TDbContext : DbContext
{
    private readonly string _connectionString = NpgsqlConnectionDefaults.Apply(connectionString);
    private TDbContext? _dbContext;

    public TDbContext CreateDbContext()
    {
        _dbContext ??= BuildContext();
        return _dbContext;
    }

    public TDbContext CreateNew() => BuildContext();

    /// <summary>Construct a new <typeparamref name="TDbContext"/> from the configured options.</summary>
    protected abstract TDbContext CreateInstance(DbContextOptions<TDbContext> options);

    /// <summary>Override to configure Npgsql-specific provider options.</summary>
    protected virtual void ConfigureNpgsqlOptions(NpgsqlDbContextOptionsBuilder builder) =>
        NpgsqlDatabaseConventions.ConfigureProvider<TDbContext>(builder);

    private TDbContext BuildContext()
    {
        var options = new DbContextOptionsBuilder<TDbContext>().ApplyConventions(
            builder => builder.UseNpgsql(_connectionString, ConfigureNpgsqlOptions),
            settings.EnableQueryLogging);

        return CreateInstance(options.Options);
    }

    public void Dispose()
    {
        _dbContext?.Dispose();
        _dbContext = null;
        GC.SuppressFinalize(this);
    }

    public async ValueTask DisposeAsync()
    {
        if (_dbContext is not null)
        {
            await _dbContext.DisposeAsync();
            _dbContext = null;
        }

        GC.SuppressFinalize(this);
    }
}
