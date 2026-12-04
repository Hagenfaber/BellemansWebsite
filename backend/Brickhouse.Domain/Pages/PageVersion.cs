using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Publishing;
using Shared.Domain;

namespace Brickhouse.Domain.Pages;

/// <summary>An immutable snapshot of a page as published.</summary>
public sealed class PageVersion : Entity
{
    public Guid PageId { get; private set; }
    public int Number { get; private set; }
    public PageDocument Document { get; private set; } = null!;
    public DateTime PublishedAt { get; private set; }
    public string PublishedBy { get; private set; } = string.Empty;

    private PageVersion()
    {
    }

    public static PageVersion Create(Page page, int number, Edit edit) => new()
    {
        Id = Guid.CreateVersion7(),
        PageId = page.Id,
        Number = number,
        Document = DocumentJson.Clone(page.Published!),
        PublishedAt = edit.At,
        PublishedBy = edit.User,
    };
}
