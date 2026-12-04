using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace Shared.Api.HealthChecks;

/// <summary>
/// The JSON every service answers on its health endpoint. The endpoint is anonymous, so a failed
/// check reports its exception type only: an exception message can name an internal host, a
/// database role or a connection string. The full exception is in the service log.
/// </summary>
public sealed record HealthCheckReport(
    string Status,
    DateTime Timestamp,
    TimeSpan Duration,
    IReadOnlyDictionary<string, HealthCheckEntry> Checks)
{
    public static HealthCheckReport From(HealthReport report) =>
        new(
            report.Status.ToString(),
            DateTime.UtcNow,
            report.TotalDuration,
            report.Entries.ToDictionary(entry => entry.Key, entry => HealthCheckEntry.From(entry.Value)));
}

public sealed record HealthCheckEntry(string Status, TimeSpan Duration, string? Error)
{
    public static HealthCheckEntry From(HealthReportEntry entry) =>
        new(entry.Status.ToString(), entry.Duration, ErrorOf(entry));

    private static string? ErrorOf(HealthReportEntry entry)
    {
        if (entry.Status == HealthStatus.Healthy)
        {
            return null;
        }

        return entry.Exception?.GetType().Name ?? "Check failed";
    }
}
