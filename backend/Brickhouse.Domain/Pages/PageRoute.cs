using Shared.Domain;

namespace Brickhouse.Domain.Pages;

/// <summary>A published page's slug in one language; unique per language.</summary>
public sealed class PageRoute : Entity
{
    public Guid PageId { get; private set; }
    public string Language { get; private set; } = string.Empty;
    public string Slug { get; private set; } = string.Empty;

    private PageRoute()
    {
    }

    public RouteKey Key => new(Language, Slug);

    internal static PageRoute Create(Guid pageId, RouteKey key) => new()
    {
        Id = Guid.CreateVersion7(),
        PageId = pageId,
        Language = key.Language,
        Slug = key.Slug,
    };
}
