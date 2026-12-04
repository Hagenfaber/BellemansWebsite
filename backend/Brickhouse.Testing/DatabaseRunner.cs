using Brickhouse.Database;
using Brickhouse.Database.Seeding;
using Brickhouse.Domain;
using Brickhouse.Domain.ContentModel;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Seeding;
using Brickhouse.Infrastructure.Images;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Npgsql;

namespace Brickhouse.Testing;

/// <summary>
/// Runs the production <see cref="DatabaseInitializer"/> (migrations, then the seeder) against a test
/// database, with real image processing and an in-memory media store; and the raw SQL tests use to
/// arrange and inspect what the APIs cannot.
/// </summary>
public static class DatabaseRunner
{
    public const string MediaPublicBaseUrl = "http://media.test/site-media";

    public static async Task<SeedReport> MigrateAndSeedAsync(
        string connectionString, string seedPath, IContentModelSource contentModel, IMediaStorage storage, TimeProvider? time = null)
    {
        await using var provider = BuildServices(connectionString, seedPath, contentModel, storage, time ?? TimeProvider.System);
        await using var scope = provider.CreateAsyncScope();
        return await scope.ServiceProvider.GetRequiredService<DatabaseInitializer>().InitializeAsync(CancellationToken.None);
    }

    public static async Task<T> ScalarAsync<T>(string connectionString, string sql)
    {
        await using var connection = new NpgsqlConnection(connectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        var value = await command.ExecuteScalarAsync();
        return value is DBNull or null ? default! : (T)value;
    }

    public static async Task ExecuteAsync(string connectionString, string sql)
    {
        await using var connection = new NpgsqlConnection(connectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        await command.ExecuteNonQueryAsync();
    }

    private static ServiceProvider BuildServices(
        string connectionString, string seedPath, IContentModelSource contentModel, IMediaStorage storage, TimeProvider time)
    {
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                [$"ConnectionStrings:{DatabaseInstaller.ConnectionStringName}"] = connectionString,
                ["Site:SeedPath"] = seedPath,
                ["Media:PublicBaseUrl"] = MediaPublicBaseUrl,
            })
            .Build();

        var services = new ServiceCollection();
        services.AddSingleton<IConfiguration>(configuration);
        services.AddLogging();
        services.AddSingleton(time);
        services.AddSingleton(contentModel);
        services.AddBrickhouseDomain();
        services.AddBrickhouseEditing();
        services.AddBrickhouseDatabase();
        services.AddBrickhouseSeeding();
        services.AddImageProcessing();
        services.Replace(ServiceDescriptor.Singleton(storage));
        return services.BuildServiceProvider();
    }
}
