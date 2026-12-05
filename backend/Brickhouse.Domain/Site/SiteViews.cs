using System.Text.Json.Nodes;
using Brickhouse.Domain.Languages;
using Brickhouse.Domain.Pages;

namespace Brickhouse.Domain.Site;

/// <summary>The site chrome for one language: languages, resolved globals and the navigation.</summary>
public sealed record SiteView(
    string Language, string DefaultLanguage, IReadOnlyList<Language> Languages, JsonObject Globals,
    IReadOnlyList<NavigationItem> Navigation);

public sealed record NavigationItem(Guid PageId, string Label, string Href);

/// <summary>A page ready to render in one language.</summary>
/// <param name="Post">A post's date, cover image and blog page; null for an ordinary page.</param>
/// <param name="DateModified">When the page was last published (UTC); in preview, when its draft was last saved.</param>
public sealed record PageView(
    Guid Id, bool IsHome, PageKind Kind, string Language, string Path, SeoView Seo, IReadOnlyList<AlternateView> Alternates,
    IReadOnlyList<SectionView> Sections, PostView? Post, DateTime DateModified);

/// <param name="CoverImage">The resolved cover image, or null.</param>
/// <param name="Blog">The blog page the post belongs to.</param>
public sealed record PostView(DateOnly? Date, JsonNode? CoverImage, BlogLinkView Blog);

/// <summary>A post's blog page: its navigation label and path in the post's language.</summary>
public sealed record BlogLinkView(Guid PageId, string Title, string Path);

/// <summary>A post on a blog list or in the feed.</summary>
/// <param name="Title">The navigation label, else the meta title.</param>
/// <param name="Excerpt">The excerpt, else the meta description.</param>
/// <param name="CoverImage">The resolved cover image, or null.</param>
public sealed record PostSummaryView(Guid Id, string Title, string Path, DateOnly? Date, string Excerpt, JsonNode? CoverImage);

/// <summary>The live posts of one language, newest first, for the RSS feed.</summary>
/// <param name="Title">The site's name (global <c>siteName</c>).</param>
/// <param name="Description">The site's description (global <c>organizationDescription</c>).</param>
/// <param name="Path">The home page's path in the language: the feed's channel link.</param>
public sealed record FeedView(string Language, string Title, string Description, string Path, IReadOnlyList<PostSummaryView> Posts);

public sealed record SeoView(string Title, string Description, bool NoIndex, JsonNode? OgImage);

public sealed record AlternateView(string Language, string Href);

public sealed record SectionView(Guid Id, string Type, JsonObject Values);

/// <summary>A page's URLs per language and when it was last published, for the sitemap.</summary>
public sealed record SitemapPageView(
    Guid PageId, bool IsHome, bool NoIndex, IReadOnlyList<AlternateView> Urls, DateTime LastModified);
