using Microsoft.EntityFrameworkCore;
using Shared.Database;

namespace Brickhouse.Database;

/// <summary>
/// The CMS database: languages, content entries and their translations. Each entity has an
/// <c>IEntityTypeConfiguration</c> in <c>EntityConfigurations/</c>, picked up from this assembly.
/// </summary>
public class BrickhouseDbContext(DbContextOptions<BrickhouseDbContext> options) : DbContext(options)
{
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(BrickhouseDbContext).Assembly);
        modelBuilder.UseApplicationGeneratedKeys();
    }

    /// <summary>
    /// snake_case is applied here as well as in the factories, so a context built by <c>dotnet ef</c>,
    /// by a test or by a host all agree on table and column names.
    /// </summary>
    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder) =>
        optionsBuilder.UseSnakeCaseNamingConvention();
}
