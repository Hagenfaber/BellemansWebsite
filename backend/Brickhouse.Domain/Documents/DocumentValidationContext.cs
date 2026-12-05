using Brickhouse.Domain.Media;

namespace Brickhouse.Domain.Documents;

/// <summary>What a document is checked against besides the section library.</summary>
public sealed class DocumentValidationContext
{
    public required string DefaultLanguage { get; init; }
    public required IReadOnlySet<string> LanguageCodes { get; init; }
    public required IReadOnlyDictionary<Guid, MediaKind> Media { get; init; }
    public required IReadOnlySet<Guid> PageIds { get; init; }

    /// <summary>Every page's own slug per language, to keep slugs unique.</summary>
    public IReadOnlyList<PageSlug> Slugs { get; init; } = [];

    /// <summary>
    /// The same context with live routes added, for checks later in the same unit of work. The slugs are
    /// the page's own; <paramref name="parentId"/> is a post's blog page.
    /// </summary>
    public DocumentValidationContext WithLiveRoutes(
        Guid pageId, IEnumerable<(string Language, string Slug)> routes, Guid? parentId = null) => new()
        {
            DefaultLanguage = DefaultLanguage,
            LanguageCodes = LanguageCodes,
            Media = Media,
            PageIds = PageIds,
            Slugs = [.. Slugs, .. routes.Select(route => new PageSlug(pageId, route.Language, route.Slug, IsPublishedRoute: true, parentId))],
        };
}

/// <param name="PageId">The page the slug belongs to.</param>
/// <param name="Language">The language code.</param>
/// <param name="Slug">The page's own slug (a post's without its blog page's).</param>
/// <param name="IsPublishedRoute">True for a live route, false for a slug in a draft.</param>
/// <param name="ParentId">A post's blog page: post slugs are unique per blog page, page slugs among pages.</param>
public sealed record PageSlug(Guid PageId, string Language, string Slug, bool IsPublishedRoute, Guid? ParentId = null);
