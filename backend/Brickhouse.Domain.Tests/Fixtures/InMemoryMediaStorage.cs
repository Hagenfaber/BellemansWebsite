using Brickhouse.Domain.Media;

namespace Brickhouse.Domain.Tests.Fixtures;

/// <summary>
/// An <see cref="IMediaStorage"/> in a dictionary. Brickhouse.Testing has a concurrent one for the API
/// tests; that project brings Postgres and the infrastructure, which these unit tests do not need.
/// </summary>
public sealed class InMemoryMediaStorage : IMediaStorage
{
    private readonly Dictionary<string, (byte[] Content, string ContentType)> _objects = new(StringComparer.Ordinal);

    public IReadOnlyCollection<string> Keys => [.. _objects.Keys.Order(StringComparer.Ordinal)];

    public string ContentTypeOf(string key) => _objects[key].ContentType;

    public byte[] ContentOf(string key) => _objects[key].Content;

    public async Task PutAsync(string key, Stream content, string contentType, CancellationToken cancellationToken)
    {
        using var buffer = new MemoryStream();
        await content.CopyToAsync(buffer, cancellationToken);
        _objects[key] = (buffer.ToArray(), contentType);
    }

    public Task<bool> ExistsAsync(string key, CancellationToken cancellationToken) => Task.FromResult(_objects.ContainsKey(key));

    public Task DeletePrefixAsync(string prefix, CancellationToken cancellationToken)
    {
        foreach (var key in _objects.Keys.Where(key => key.StartsWith(prefix, StringComparison.Ordinal)).ToList())
        {
            _objects.Remove(key);
        }

        return Task.CompletedTask;
    }
}
