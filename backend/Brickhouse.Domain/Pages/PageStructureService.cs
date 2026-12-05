using Brickhouse.Domain.Activity;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Publishing;
using Brickhouse.Domain.Redirects;
using Brickhouse.Domain.Search;
using JV.ResultUtilities;

namespace Brickhouse.Domain.Pages;

/// <summary>The set and order of pages: deleting (with optional permanent redirects) and reordering.</summary>
public sealed class PageStructureService(
    IPageRepository pages,
    DocumentValidationContextFactory contexts,
    RedirectAutomation redirects,
    ActivityLog activity,
    ISearchEngineNotifier searchEngines)
{
    private const string PagesLabel = "Pages";

    /// <summary>
    /// Deletes a page (never home, nor a blog page that still has posts). With <paramref name="redirectToPageId"/>, every live path of the
    /// page redirects permanently to that page in the same language (else its default-language path).
    /// Search engines are told that its former paths changed.
    /// </summary>
    public async Task<Result> DeleteAsync(Guid id, Guid? redirectToPageId, Edit edit, CancellationToken cancellationToken)
    {
        var all = await pages.ListWithRoutesAsync(cancellationToken);
        var page = all.Find(candidate => candidate.Id == id);
        if (page is null)
        {
            return Result.Error(ValidationKeys.Page.NotFound, id);
        }

        if (page.IsHome)
        {
            return Result.Error(ValidationKeys.Page.HomeCannotBeDeleted);
        }

        var posts = all.Count(candidate => candidate.ParentId == page.Id);
        if (posts > 0)
        {
            return Result.Error(ValidationKeys.Page.HasPosts, posts);
        }

        var context = await contexts.CreateAsync(cancellationToken);
        var redirected = await RedirectAsync(page, all, redirectToPageId, context.DefaultLanguage, edit, cancellationToken);
        if (redirected.IsFailure)
        {
            return redirected;
        }

        pages.Delete(page);
        activity.Record(ActivityActions.PageDeleted, PageTargets.For(page, context.DefaultLanguage), edit);
        searchEngines.Notify(SiteRoutes.LivePathsOf(page, context.DefaultLanguage));
        return Result.Ok();
    }

    /// <summary>Puts the pages in the given order; the list must name every page exactly once and no post.</summary>
    public async Task<Result> ReorderAsync(IReadOnlyList<Guid> pageIds, Edit edit, CancellationToken cancellationToken)
    {
        var all = (await pages.GetAllAsync(cancellationToken)).FindAll(page => !page.IsPost);
        var complete = pageIds.Count == all.Count && pageIds.Distinct().Count() == all.Count
            && all.TrueForAll(page => pageIds.Contains(page.Id));
        if (!complete)
        {
            return Result.Error(ValidationKeys.Page.OrderMismatch);
        }

        var positions = pageIds.Select((pageId, index) => (pageId, index)).ToDictionary(entry => entry.pageId, entry => entry.index);
        foreach (var page in all)
        {
            page.MoveTo(positions[page.Id]);
        }

        activity.Record(ActivityActions.PagesReordered, new ActivityTarget(ActivityTargets.Page, null, PagesLabel), edit);
        return Result.Ok();
    }

    private async Task<Result> RedirectAsync(
        Page page, List<Page> all, Guid? targetId, string defaultLanguage, Edit edit, CancellationToken cancellationToken)
    {
        if (targetId is null)
        {
            return Result.Ok();
        }

        var target = all.Find(candidate => candidate.Id == targetId && candidate.Id != page.Id);
        if (target is null)
        {
            return Result.Error(ValidationKeys.Page.RedirectTargetInvalid);
        }

        var moves = page.Routes
            .Select(route => new PathMove(
                SitePaths.For(route.Language, route.Slug, defaultLanguage),
                SiteRoutes.PathOf(target, route.Language, defaultLanguage)))
            .ToList();
        var remaining = all.Where(candidate => candidate.Id != page.Id);
        await redirects.ApplyAsync(moves, SiteRoutes.LivePaths(remaining, defaultLanguage), edit, cancellationToken);
        return Result.Ok();
    }
}
