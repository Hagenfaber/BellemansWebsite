using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.Logging;

namespace Shared.Database;

/// <summary>
/// The options every connection-string-based context gets: the provider, the snake_case naming
/// convention, and optional sensitive-data logging for local debugging.
/// </summary>
public static class DbContextOptionsConventions
{
    public static TBuilder ApplyConventions<TBuilder>(
        this TBuilder builder,
        Action<TBuilder> useProvider,
        bool enableSensitiveDataLogging)
        where TBuilder : DbContextOptionsBuilder
    {
        useProvider(builder);
        builder.UseSnakeCaseNamingConvention();

        if (enableSensitiveDataLogging)
        {
            builder
                .EnableSensitiveDataLogging()
                .LogTo(Console.WriteLine, (eventId, logLevel) => logLevel >= LogLevel.Information
                    || eventId == RelationalEventId.DataReaderDisposing);
        }

        return builder;
    }
}
