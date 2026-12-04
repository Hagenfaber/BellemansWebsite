using Brickhouse.Database.Configuration;
using Microsoft.EntityFrameworkCore;
using Shared.Database;

namespace Brickhouse.Database;

/// <summary>
/// Runtime factory. <see cref="BaseDbContextFactory{TDbContext}"/> supplies Npgsql, the pinned
/// Postgres version, the migrations assembly and snake_case; this only constructs the context.
/// </summary>
public sealed class BrickhouseDbContextFactory(DatabaseSettings settings, string connectionString)
    : BaseDbContextFactory<BrickhouseDbContext>(settings, connectionString)
{
    protected override BrickhouseDbContext CreateInstance(DbContextOptions<BrickhouseDbContext> options) =>
        new(options);
}
