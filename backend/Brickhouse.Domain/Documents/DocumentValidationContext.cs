using Brickhouse.Domain.Media;

namespace Brickhouse.Domain.Documents;

/// <summary>What a document is checked against besides the section library.</summary>
public sealed class DocumentValidationContext
{
    public required string DefaultLanguage { get; init; }
    public required IReadOnlySet<string> LanguageCodes { get; init; }
    public required IReadOnlyDictionary<Guid, MediaKind> Media { get; init; }
    public required IReadOnlySet<Guid> PageIds { get; init; }

    /// <summary>Every page's slug per language, to keep slugs unique.</summary>
    public IReadOnlyList<PageSlug> Slugs { get; init; } = [];

    /// <summary>The same context with live routes added, for checks later in the same unit of work.</summary>
    public DocumentValidationContext WithLiveRoutes(Guid pageId, IEnumerable<(string Language, string Slug)> routes) => new()
    {
        DefaultLanguage = DefaultLanguage,
        LanguageCodes = LanguageCodes,
        Media = Media,
        PageIds = PageIds,
        Slugs = [.. Slugs, .. routes.Select(route => new PageSlug(pageId, route.Language, route.Slug, IsPublishedRoute: true))],
    };
}

/// <param name="PageId">The page the slug belongs to.</param>
/// <param name="Language">The language code.</param>
/// <param name="Slug">The slug.</param>
/// <param name="IsPublishedRoute">True for a live route, false for a slug in a draft.</param>
public sealed record PageSlug(Guid PageId, string Language, string Slug, bool IsPublishedRoute);
