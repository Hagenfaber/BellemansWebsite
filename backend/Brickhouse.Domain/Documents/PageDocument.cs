using System.Text.Json;

namespace Brickhouse.Domain.Documents;

/// <summary>
/// A page as editors build it: per-language routing and SEO, and an ordered list of sections whose
/// values follow the section library. The same shape in drafts, published copies, versions, seed and export.
/// </summary>
public sealed record PageDocument
{
    private readonly IReadOnlyDictionary<string, PageLocalization> _localized = new Dictionary<string, PageLocalization>();
    private readonly IReadOnlyList<Section> _sections = [];

    public bool ShowInNavigation { get; init; }

    /// <summary>The post's date and cover image; null for an ordinary page.</summary>
    public PostMetadata? Post { get; init; }

    /// <summary>Per language code; a language with no entry is not published for this page.</summary>
    public IReadOnlyDictionary<string, PageLocalization> Localized
    {
        get => _localized;
        init => _localized = value ?? new Dictionary<string, PageLocalization>();
    }

    public IReadOnlyList<Section> Sections
    {
        get => _sections;
        init => _sections = value ?? [];
    }

    public PageLocalization? LocalizationFor(string languageCode) => Localized.GetValueOrDefault(languageCode);

    /// <summary>Whether this document publishes the page in <paramref name="languageCode"/>.</summary>
    public bool IsPublishedIn(string languageCode) => LocalizationFor(languageCode) is { Published: true };
}

public sealed record PageLocalization
{
    private readonly string _slug = string.Empty;

    /// <summary>One path segment; empty for the home page.</summary>
    public string Slug
    {
        get => _slug;
        init => _slug = value ?? string.Empty;
    }

    public string? NavigationLabel { get; init; }
    public string? MetaTitle { get; init; }
    public string? MetaDescription { get; init; }

    /// <summary>
    /// The search phrase this language of the page should rank for; only the admin's content analysis
    /// reads it, so the site never shows it.
    /// </summary>
    public string? FocusKeyphrase { get; init; }

    public ImageReference? OgImage { get; init; }

    /// <summary>A post's teaser on the blog list and in the feed; the meta description stands in when empty.</summary>
    public string? Excerpt { get; init; }

    public bool NoIndex { get; init; }
    public bool Published { get; init; }
}

/// <summary>What a post has besides a page's content.</summary>
/// <param name="Date">The date shown with the post and by which blog lists are ordered, newest first.</param>
/// <param name="CoverImage">The image of the post on the blog list; null for none.</param>
public sealed record PostMetadata(DateOnly? Date, ImageReference? CoverImage);

/// <summary>An image chosen from the media library, with the alt text for this place.</summary>
public sealed record ImageReference(Guid MediaId, string? Alt);

/// <summary>One section of a page: a section type and its values.</summary>
public sealed record Section
{
    private readonly JsonElement _values = DocumentJson.EmptyObject;

    public Guid Id { get; init; }
    public string Type { get; init; } = string.Empty;
    public bool Hidden { get; init; }

    /// <summary>
    /// The values by field name: a language map for a translatable field, the raw value otherwise,
    /// <c>[{ id, values }]</c> for a list.
    /// </summary>
    public JsonElement Values
    {
        get => _values;
        init => _values = DocumentJson.ObjectOrEmpty(value);
    }
}

/// <summary>The site-wide values (site name, navigation and footer texts, contact details, …).</summary>
public sealed record GlobalsDocument
{
    private readonly JsonElement _values = DocumentJson.EmptyObject;

    public JsonElement Values
    {
        get => _values;
        init => _values = DocumentJson.ObjectOrEmpty(value);
    }
}
