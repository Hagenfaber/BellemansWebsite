using System.ComponentModel;
using System.Text.Json.Nodes;
using Brickhouse.Domain.Site;
using Brickhouse.Public.Api.Controllers.Languages.Models;

namespace Brickhouse.Public.Api.Controllers.Site.Models;

public class SiteResponse
{
    [Description("The language code the site is rendered in.")]
    public required string Language { get; init; }

    [Description("The default language's code: it has no URL prefix and supplies every missing translation.")]
    public required string DefaultLanguage { get; init; }

    [Description("The languages the site is published in (every language in preview), the default first.")]
    public required IReadOnlyList<LanguageResponse> Languages { get; init; }

    [Description("The site-wide values by field name, resolved for the language: text as strings, images, links and lists resolved.")]
    public required JsonObject Globals { get; init; }

    [Description("The pages shown in the navigation, in order.")]
    public required IReadOnlyList<NavigationItem> Navigation { get; init; }

    public static SiteResponse Map(SiteView site) => new()
    {
        Language = site.Language,
        DefaultLanguage = site.DefaultLanguage,
        Languages = [.. site.Languages.Select(LanguageResponse.Map)],
        Globals = site.Globals,
        Navigation = [.. site.Navigation.Select(NavigationItem.Map)],
    };
}

public class NavigationItem
{
    public required Guid PageId { get; init; }
    public required string Label { get; init; }

    [Description("The site-relative path, such as / or /en/over.")]
    public required string Href { get; init; }

    public static NavigationItem Map(Domain.Site.NavigationItem item) => new() { PageId = item.PageId, Label = item.Label, Href = item.Href };
}

public class ResolvedPage
{
    public required Guid Id { get; init; }
    public required bool IsHome { get; init; }
    public required string Language { get; init; }

    [Description("The page's site-relative path in this language.")]
    public required string Path { get; init; }

    public required PageSeo Seo { get; init; }

    [Description("The page's path in every language it is published in, this one included.")]
    public required IReadOnlyList<Alternate> Alternates { get; init; }

    [Description("The visible sections in order, their values resolved for the language with fallback.")]
    public required IReadOnlyList<ResolvedSection> Sections { get; init; }

    public static ResolvedPage Map(PageView page) => new()
    {
        Id = page.Id,
        IsHome = page.IsHome,
        Language = page.Language,
        Path = page.Path,
        Seo = new PageSeo
        {
            Title = page.Seo.Title,
            Description = page.Seo.Description,
            NoIndex = page.Seo.NoIndex,
            OgImage = page.Seo.OgImage as JsonObject,
        },
        Alternates = [.. page.Alternates.Select(Alternate.Map)],
        Sections = [.. page.Sections.Select(section => new ResolvedSection { Id = section.Id, Type = section.Type, Values = section.Values })],
    };
}

public class PageSeo
{
    public required string Title { get; init; }
    public required string Description { get; init; }
    public required bool NoIndex { get; init; }

    [Description("A resolved image { mediaId, url, srcset, width, height, alt, focalX, focalY }, or null.")]
    public JsonObject? OgImage { get; init; }
}

public class Alternate
{
    public required string Language { get; init; }
    public required string Href { get; init; }

    public static Alternate Map(AlternateView alternate) => new() { Language = alternate.Language, Href = alternate.Href };
}

public class ResolvedSection
{
    public required Guid Id { get; init; }

    [Description("The section type from the section library.")]
    public required string Type { get; init; }

    [Description("The resolved values by field name; their shape follows the section type.")]
    public required JsonObject Values { get; init; }
}

public class SitemapResponse
{
    public required IReadOnlyList<SitemapPage> Pages { get; init; }

    public static SitemapResponse Map(IReadOnlyList<SitemapPageView> pages) => new()
    {
        Pages = [.. pages.Select(page => new SitemapPage
        {
            PageId = page.PageId,
            IsHome = page.IsHome,
            NoIndex = page.NoIndex,
            Urls = [.. page.Urls.Select(url => new SitemapUrl { Language = url.Language, Path = url.Href })],
        })],
    };
}

public class SitemapPage
{
    public required Guid PageId { get; init; }
    public required bool IsHome { get; init; }

    [Description("True when the page should not be indexed in any language it is published in.")]
    public required bool NoIndex { get; init; }

    [Description("The page's indexable paths per language.")]
    public required IReadOnlyList<SitemapUrl> Urls { get; init; }
}

public class SitemapUrl
{
    public required string Language { get; init; }
    public required string Path { get; init; }
}
