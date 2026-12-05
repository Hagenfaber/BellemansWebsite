using Brickhouse.Domain.Documents;
using Shared.Domain;

namespace Brickhouse.Domain.Pages;

/// <summary>
/// A published page's slug in one language; unique per language. A post's slug is its blog page's slug
/// and its own (<c>blog/my-post</c>), so the path lookup stays one indexed query.
/// </summary>
public sealed class PageRoute : Entity
{
    /// <summary>Two slugs and the slash between them: a post's route.</summary>
    public const int SlugMaxLength = (Slugs.MaxLength * 2) + 1;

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
