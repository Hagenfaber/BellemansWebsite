using System.Text.Json.Nodes;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Pages;

namespace Brickhouse.Domain.Site;

/// <summary>
/// The posts the site lists in one language: live ones only, newest date first (then by title). A
/// <c>postList</c> section on a blog page (a page with posts) lists that page's posts; anywhere else, and in
/// the feed, every post of the site.
/// </summary>
public sealed class PostLists(SiteSnapshot snapshot, string language, ValueResolver values)
{
    /// <summary>The section type whose resolved values carry the posts it lists.</summary>
    public const string SectionType = "postList";

    /// <summary>The <see cref="SectionType"/>'s optional number field: how many posts to list.</summary>
    public const string LimitField = "limit";

    /// <summary>The resolved value the posts are added as.</summary>
    public const string PostsField = "posts";

    /// <summary>The posts of the page the section is on when it has any, else every post; at most <paramref name="limit"/>.</summary>
    public IReadOnlyList<PostSummaryView> ForSection(SitePage page, int? limit)
    {
        var blogId = snapshot.Pages.Any(post => post.ParentId == page.Id) ? page.Id : (Guid?)null;
        var posts = Live(blogId);
        return limit is { } count ? [.. posts.Take(count)] : posts;
    }

    /// <summary>The live posts of <paramref name="blogId"/>, or of the whole site when null.</summary>
    public IReadOnlyList<PostSummaryView> Live(Guid? blogId = null) =>
        [.. snapshot.Pages
            .Where(post => post.IsPost && (blogId is null || post.ParentId == blogId) && snapshot.IsPageVisibleIn(post, language))
            .Select(Summarize)
            .OrderByDescending(post => post.Date ?? DateOnly.MinValue)
            .ThenBy(post => post.Title, StringComparer.OrdinalIgnoreCase)];

    public static JsonArray ToJson(IEnumerable<PostSummaryView> posts) =>
        [.. posts.Select(post => new JsonObject
        {
            ["id"] = post.Id,
            ["title"] = post.Title,
            ["path"] = post.Path,
            ["date"] = post.Date?.ToString("yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture),
            ["excerpt"] = post.Excerpt,
            ["coverImage"] = post.CoverImage?.DeepClone(),
        })];

    private PostSummaryView Summarize(SitePage post)
    {
        var own = post.Document.LocalizationFor(language);
        var fallback = post.Document.LocalizationFor(snapshot.DefaultLanguage);
        return new PostSummaryView(
            post.Id,
            SiteRenderer.NavigationLabel(snapshot, post, language),
            snapshot.PathOf(post, language)!,
            post.Document.Post?.Date,
            SiteRenderer.FirstNonBlank(own?.Excerpt, own?.MetaDescription, fallback?.Excerpt, fallback?.MetaDescription),
            values.ResolveImage(post.Document.Post?.CoverImage));
    }
}
