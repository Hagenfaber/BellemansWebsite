using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Shared.Database;

namespace Brickhouse.Database;

/// <summary>
/// Design-time factory used by <c>dotnet ef</c>. Reads
/// <c>ConnectionStrings__Brickhouse</c> and falls back to the local compose Postgres on port 5440.
/// <c>migrations add</c> never connects; the Admin API applies migrations itself at startup.
/// </summary>
public sealed class BrickhouseDesignTimeDbContextFactory : IDesignTimeDbContextFactory<BrickhouseDbContext>
{
    internal const string FallbackConnectionString =
        "Host=localhost;Port=5440;Database=site;Username=cms;Password=cms";

    public BrickhouseDbContext CreateDbContext(string[] args)
    {
        var connectionString =
            Environment.GetEnvironmentVariable($"ConnectionStrings__{DatabaseInstaller.ConnectionStringName}")
            ?? FallbackConnectionString;

        var options = new DbContextOptionsBuilder<BrickhouseDbContext>()
            .UseNpgsql(connectionString, NpgsqlDatabaseConventions.ConfigureProvider<BrickhouseDbContext>)
            .UseSnakeCaseNamingConvention()
            .Options;

        return new BrickhouseDbContext(options);
    }
}
