using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Publishing;
using JV.ResultUtilities;

namespace Brickhouse.Domain.Pages;

/// <summary>
/// A page of the site. Its published routes (language and slug) are kept as rows next to the
/// document, so resolving a path is one indexed lookup. A post's route holds its blog page's slug too
/// (<c>blog/my-post</c>), so it is live only while the blog page is live in that language and moves
/// when the blog page's slug does.
/// </summary>
public sealed class Page : PublishableEntity<PageDocument>
{
    private readonly List<PageRoute> _routes = [];

    public bool IsHome { get; private set; }

    /// <summary>Set at creation and never changed.</summary>
    public PageKind Kind { get; private set; }

    /// <summary>A post's blog page; null for an ordinary page. Set at creation and never changed.</summary>
    public Guid? ParentId { get; private set; }

    /// <summary>The page order (navigation); 0 for posts, which are ordered by their date.</summary>
    public int SortOrder { get; private set; }
    public DateTime? ScheduledPublishAt { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public string CreatedBy { get; private set; } = string.Empty;
    public IReadOnlyCollection<PageRoute> Routes => _routes;

    private Page()
    {
    }

    private Page(Guid id, bool isHome, int sortOrder, PageDocument draft, Edit edit, Guid? parentId = null)
    {
        Id = id;
        IsHome = isHome;
        Kind = parentId is null ? PageKind.Page : PageKind.Post;
        ParentId = parentId;
        SortOrder = sortOrder;
        CreatedAt = edit.At;
        CreatedBy = edit.User;
        ReplaceDraft(draft, edit);
    }

    public PageIdentity Identity => new(Id, IsHome, ParentId);

    public bool IsPost => Kind == PageKind.Post;

    /// <summary>A new, unpublished page. Only the seeder creates the home page.</summary>
    public static Page Create(PageDocument draft, int sortOrder, Edit edit) =>
        new(Guid.CreateVersion7(), isHome: false, sortOrder, draft, edit);

    /// <summary>A new, unpublished post of the blog page <paramref name="blogId"/>.</summary>
    public static Page CreatePost(Guid blogId, PageDocument draft, Edit edit) =>
        new(Guid.CreateVersion7(), isHome: false, sortOrder: 0, draft, edit, blogId);

    /// <summary>A page from the seed: its own id, and already published as version 1.</summary>
    public static Page CreateSeeded(Guid id, bool isHome, int sortOrder, PageDocument document, Edit edit)
    {
        var page = new Page(id, isHome, sortOrder, document, edit);
        page.Publish(edit);
        return page;
    }

    /// <summary>A post from the seed: its own id, and already published as version 1 under <paramref name="blog"/>.</summary>
    public static Page CreateSeededPost(Guid id, Page blog, PageDocument document, Edit edit)
    {
        var post = new Page(id, isHome: false, sortOrder: 0, document, edit, blog.Id);
        post.Publish(edit, blog);
        return post;
    }

    /// <summary>
    /// Publishes the draft, clears any schedule and brings the routes in line. A post needs its
    /// <paramref name="blog"/> page: it is live only in the languages the blog page is live in.
    /// </summary>
    public PagePublication Publish(Edit edit, Page? blog = null)
    {
        var previous = RouteKeys();
        var version = MarkPublished(edit);
        ScheduledPublishAt = null;
        SyncRoutes(blog);
        return new PagePublication(version, previous, RouteKeys());
    }

    /// <summary>
    /// Brings a post's routes in line with its blog page's after the blog page was published: its paths
    /// move with the blog page's slug, and it goes live or offline with the blog page per language.
    /// </summary>
    public RouteChange FollowBlog(Page blog)
    {
        var previous = RouteKeys();
        if (Published is not null)
        {
            SyncRoutes(blog);
        }

        return new RouteChange(previous, RouteKeys());
    }

    public Result Schedule(DateTime? publishAt, DateTime now)
    {
        if (publishAt is { } at && at <= now)
        {
            return Result.Error(ValidationKeys.Page.ScheduleInPast);
        }

        ScheduledPublishAt = publishAt;
        return Result.Ok();
    }

    public void MoveTo(int sortOrder) => SortOrder = sortOrder;

    public IReadOnlyList<RouteKey> RouteKeys() => [.. _routes.Select(route => route.Key)];

    private void SyncRoutes(Page? blog)
    {
        var desired = Published!.Localized
            .Where(entry => entry.Value.Published)
            .Select(entry => RouteKeyFor(entry.Key, entry.Value.Slug, blog))
            .OfType<RouteKey>()
            .ToHashSet();

        _routes.RemoveAll(route => !desired.Contains(route.Key));
        foreach (var key in desired.Where(key => !_routes.Exists(route => route.Key == key)))
        {
            _routes.Add(PageRoute.Create(Id, key));
        }
    }

    /// <summary>A page's route is its slug; a post's is its blog page's route and its slug, if the blog page is live.</summary>
    private RouteKey? RouteKeyFor(string language, string slug, Page? blog)
    {
        if (!IsPost)
        {
            return new RouteKey(language, slug);
        }

        if (blog is null || blog.Id != ParentId)
        {
            throw new InvalidOperationException($"Post {Id} is published with its blog page {ParentId}.");
        }

        var blogRoute = blog.Routes.FirstOrDefault(route => route.Language == language);
        return blogRoute is null ? null : new RouteKey(language, SiteRoutes.PostSlug(blogRoute.Slug, slug));
    }
}

/// <summary>
/// A live address of a page: its slug in one language. A post's slug is two segments, its blog page's
/// slug and its own (<c>blog/my-post</c>).
/// </summary>
public sealed record RouteKey(string Language, string Slug);

/// <summary>How a page's routes changed.</summary>
/// <param name="Previous">The routes before.</param>
/// <param name="Current">The routes after.</param>
public record RouteChange(IReadOnlyList<RouteKey> Previous, IReadOnlyList<RouteKey> Current);

/// <param name="Version">The version the publication created.</param>
/// <param name="Previous">The routes before.</param>
/// <param name="Current">The routes after.</param>
public sealed record PagePublication(int Version, IReadOnlyList<RouteKey> Previous, IReadOnlyList<RouteKey> Current)
    : RouteChange(Previous, Current);
