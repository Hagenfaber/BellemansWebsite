using System.Text.Json.Nodes;
using Brickhouse.Domain.Languages;

namespace Brickhouse.Domain.Site;

/// <summary>The site chrome for one language: languages, resolved globals and the navigation.</summary>
public sealed record SiteView(
    string Language, string DefaultLanguage, IReadOnlyList<Language> Languages, JsonObject Globals,
    IReadOnlyList<NavigationItem> Navigation);

public sealed record NavigationItem(Guid PageId, string Label, string Href);

/// <summary>A page ready to render in one language.</summary>
public sealed record PageView(
    Guid Id, bool IsHome, string Language, string Path, SeoView Seo, IReadOnlyList<AlternateView> Alternates,
    IReadOnlyList<SectionView> Sections);

public sealed record SeoView(string Title, string Description, bool NoIndex, JsonNode? OgImage);

public sealed record AlternateView(string Language, string Href);

public sealed record SectionView(Guid Id, string Type, JsonObject Values);

/// <summary>A page's URLs per language, for the sitemap.</summary>
public sealed record SitemapPageView(Guid PageId, bool IsHome, bool NoIndex, IReadOnlyList<AlternateView> Urls);
