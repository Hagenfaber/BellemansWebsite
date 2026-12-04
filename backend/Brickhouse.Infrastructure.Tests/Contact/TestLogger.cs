using Microsoft.Extensions.Logging;

namespace Brickhouse.Infrastructure.Tests.Contact;

/// <summary>Captures log entries with their structured values, so tests can check what was (not) logged.</summary>
internal sealed class TestLogger<T> : ILogger<T>
{
    public List<LogEntry> Entries { get; } = [];

    public IDisposable? BeginScope<TState>(TState state)
        where TState : notnull => null;

    public bool IsEnabled(LogLevel logLevel) => true;

    public void Log<TState>(
        LogLevel logLevel, EventId eventId, TState state, Exception? exception, Func<TState, Exception?, string> formatter)
    {
        var values = state as IEnumerable<KeyValuePair<string, object?>> ?? [];
        Entries.Add(new LogEntry(
            logLevel,
            formatter(state, exception),
            values.ToDictionary(pair => pair.Key, pair => pair.Value),
            exception));
    }
}

internal sealed record LogEntry(LogLevel Level, string Message, IReadOnlyDictionary<string, object?> Values, Exception? Exception)
{
    /// <summary>Everything the entry would write: the message, every structured value and the exception.</summary>
    public string Everything =>
        string.Join(" | ", [Message, .. Values.Values.Select(value => value?.ToString() ?? string.Empty), Exception?.ToString() ?? string.Empty]);
}
