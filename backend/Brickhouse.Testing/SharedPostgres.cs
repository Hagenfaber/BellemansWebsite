using Npgsql;
using Testcontainers.PostgreSql;

namespace Brickhouse.Testing;

/// <summary>
/// One <c>postgres:18-alpine</c> container for the whole test run, started on first use, and an empty
/// database per caller. Testcontainers' reaper removes the container when the test process exits.
/// </summary>
public static class SharedPostgres
{
    /// <summary>The image the compose stack runs, so the migrations meet the Postgres version developers run.</summary>
    public const string Image = "postgres:18-alpine";

    private static readonly Lazy<Task<PostgreSqlContainer>> Container = new(StartAsync);
    private static int _databaseCount;

    /// <summary>Creates an empty database and returns the connection string pointing at it.</summary>
    public static async Task<string> CreateDatabaseAsync()
    {
        var container = await Container.Value;
        var database = $"site_test_{Interlocked.Increment(ref _databaseCount)}";

        await using var connection = new NpgsqlConnection(container.GetConnectionString());
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand($"""CREATE DATABASE "{database}" """, connection);
        await command.ExecuteNonQueryAsync();

        // A pool per database keeps idle connections for 300 seconds by default; bound and prune it so
        // finished test classes do not exhaust the server's connection slots.
        return new NpgsqlConnectionStringBuilder(container.GetConnectionString())
        {
            Database = database,
            MaxPoolSize = 10,
            ConnectionIdleLifetime = 10,
        }.ConnectionString;
    }

    private static async Task<PostgreSqlContainer> StartAsync()
    {
        var container = new PostgreSqlBuilder(Image).Build();
        await container.StartAsync();
        return container;
    }
}
