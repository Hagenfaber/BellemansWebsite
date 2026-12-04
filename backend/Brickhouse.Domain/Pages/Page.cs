using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Publishing;
using JV.ResultUtilities;

namespace Brickhouse.Domain.Pages;

/// <summary>
/// A page of the site. Its published routes (language and slug) are kept as rows next to the
/// document, so resolving a path is one indexed lookup.
/// </summary>
public sealed class Page : PublishableEntity<PageDocument>
{
    private readonly List<PageRoute> _routes = [];

    public bool IsHome { get; private set; }
    public int SortOrder { get; private set; }
    public DateTime? ScheduledPublishAt { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public string CreatedBy { get; private set; } = string.Empty;
    public IReadOnlyCollection<PageRoute> Routes => _routes;

    private Page()
    {
    }

    private Page(Guid id, bool isHome, int sortOrder, PageDocument draft, Edit edit)
    {
        Id = id;
        IsHome = isHome;
        SortOrder = sortOrder;
        CreatedAt = edit.At;
        CreatedBy = edit.User;
        ReplaceDraft(draft, edit);
    }

    public PageIdentity Identity => new(Id, IsHome);

    /// <summary>A new, unpublished page. Only the seeder creates the home page.</summary>
    public static Page Create(PageDocument draft, int sortOrder, Edit edit) =>
        new(Guid.CreateVersion7(), isHome: false, sortOrder, draft, edit);

    /// <summary>A page from the seed: its own id, and already published as version 1.</summary>
    public static Page CreateSeeded(Guid id, bool isHome, int sortOrder, PageDocument document, Edit edit)
    {
        var page = new Page(id, isHome, sortOrder, document, edit);
        page.Publish(edit);
        return page;
    }

    /// <summary>Publishes the draft, clears any schedule and brings the routes in line.</summary>
    public PagePublication Publish(Edit edit)
    {
        var previous = RouteKeys();
        var version = MarkPublished(edit);
        ScheduledPublishAt = null;
        SyncRoutes();
        return new PagePublication(version, previous, RouteKeys());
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

    private void SyncRoutes()
    {
        var desired = Published!.Localized
            .Where(entry => entry.Value.Published)
            .Select(entry => new RouteKey(entry.Key, entry.Value.Slug))
            .ToHashSet();

        _routes.RemoveAll(route => !desired.Contains(route.Key));
        foreach (var key in desired.Where(key => !_routes.Exists(route => route.Key == key)))
        {
            _routes.Add(PageRoute.Create(Id, key));
        }
    }
}

/// <summary>A live address of a page: its slug in one language.</summary>
public sealed record RouteKey(string Language, string Slug);

/// <param name="Version">The version the publication created.</param>
/// <param name="Previous">The routes before.</param>
/// <param name="Current">The routes after.</param>
public sealed record PagePublication(int Version, IReadOnlyList<RouteKey> Previous, IReadOnlyList<RouteKey> Current);
