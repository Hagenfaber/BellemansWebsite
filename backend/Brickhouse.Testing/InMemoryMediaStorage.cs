using System.Collections.Concurrent;
using Brickhouse.Domain.Media;

namespace Brickhouse.Testing;

/// <summary>An <see cref="IMediaStorage"/> in memory, for tests that do not need RustFS.</summary>
public sealed class InMemoryMediaStorage : IMediaStorage
{
    private readonly ConcurrentDictionary<string, StoredObject> _objects = new(StringComparer.Ordinal);

    public IReadOnlyCollection<string> Keys => [.. _objects.Keys.Order(StringComparer.Ordinal)];

    public StoredObject? Get(string key) => _objects.GetValueOrDefault(key);

    public void Clear() => _objects.Clear();

    public async Task PutAsync(string key, Stream content, string contentType, CancellationToken cancellationToken)
    {
        using var buffer = new MemoryStream();
        await content.CopyToAsync(buffer, cancellationToken);
        _objects[key] = new StoredObject(buffer.ToArray(), contentType);
    }

    public Task<bool> ExistsAsync(string key, CancellationToken cancellationToken) => Task.FromResult(_objects.ContainsKey(key));

    public Task DeletePrefixAsync(string prefix, CancellationToken cancellationToken)
    {
        foreach (var key in _objects.Keys.Where(key => key.StartsWith(prefix, StringComparison.Ordinal)))
        {
            _objects.TryRemove(key, out _);
        }

        return Task.CompletedTask;
    }
}

public sealed record StoredObject(byte[] Content, string ContentType);
