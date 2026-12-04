using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Publishing;
using Shared.Domain;

namespace Brickhouse.Domain.Globals;

/// <summary>An immutable snapshot of the globals as published.</summary>
public sealed class GlobalsVersion : Entity
{
    public int Number { get; private set; }
    public GlobalsDocument Document { get; private set; } = null!;
    public DateTime PublishedAt { get; private set; }
    public string PublishedBy { get; private set; } = string.Empty;

    private GlobalsVersion()
    {
    }

    public static GlobalsVersion Create(SiteGlobals globals, int number, Edit edit) => new()
    {
        Id = Guid.CreateVersion7(),
        Number = number,
        Document = DocumentJson.Clone(globals.Published!),
        PublishedAt = edit.At,
        PublishedBy = edit.User,
    };
}
