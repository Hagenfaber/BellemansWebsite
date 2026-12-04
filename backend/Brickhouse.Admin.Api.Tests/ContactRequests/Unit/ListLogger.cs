using Microsoft.Extensions.Logging;

namespace Brickhouse.Admin.Api.Tests.ContactRequests.Unit;

/// <summary>Captures log entries with their structured values.</summary>
internal sealed class ListLogger<T> : ILogger<T>
{
    private readonly List<LoggedEntry> _entries = [];

    public IReadOnlyList<LoggedEntry> Entries
    {
        get
        {
            lock (_entries)
            {
                return [.. _entries];
            }
        }
    }

    public IDisposable? BeginScope<TState>(TState state)
        where TState : notnull => null;

    public bool IsEnabled(LogLevel logLevel) => true;

    public void Log<TState>(
        LogLevel logLevel, EventId eventId, TState state, Exception? exception, Func<TState, Exception?, string> formatter)
    {
        var values = (state as IEnumerable<KeyValuePair<string, object?>> ?? []).ToDictionary(pair => pair.Key, pair => pair.Value);
        lock (_entries)
        {
            _entries.Add(new LoggedEntry(logLevel, formatter(state, exception), values));
        }
    }
}

internal sealed record LoggedEntry(LogLevel Level, string Message, IReadOnlyDictionary<string, object?> Values)
{
    public string Everything => string.Join(" | ", [Message, .. Values.Values.Select(value => value?.ToString() ?? string.Empty)]);
}
