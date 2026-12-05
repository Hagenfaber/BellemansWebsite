using Brickhouse.Domain.Activity;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Publishing;
using Brickhouse.Domain.Redirects;
using Brickhouse.Domain.Search;
using JV.ResultUtilities;

namespace Brickhouse.Domain.Pages;

/// <summary>
/// Publishing pages, now or at a scheduled moment. Publishing validates strictly, snapshots a
/// version, updates the live routes (a blog page's posts follow its slug and languages), turns every
/// changed path into a permanent redirect and tells search engines which paths changed.
/// </summary>
public sealed class PagePublishingService(
    IPageRepository pages,
    DocumentValidator validator,
    DocumentValidationContextFactory contexts,
    RedirectAutomation redirects,
    ActivityLog activity,
    ISearchEngineNotifier searchEngines)
{
    public async Task<Result<PageChange>> PublishAsync(Guid id, Edit edit, CancellationToken cancellationToken)
    {
        var all = await pages.ListWithRoutesAsync(cancellationToken);
        var page = all.Find(candidate => candidate.Id == id);
        if (page is null)
        {
            return Result.Error(ValidationKeys.Page.NotFound, id);
        }

        var context = await contexts.CreateAsync(cancellationToken);
        return await PublishAsync(page, all, context, edit, cancellationToken);
    }

    public async Task<Result<PageChange>> ScheduleAsync(Guid id, DateTime? publishAt, Edit edit, CancellationToken cancellationToken)
    {
        var page = await pages.GetWithRoutesAsync(id, cancellationToken);
        if (page is null)
        {
            return Result.Error(ValidationKeys.Page.NotFound, id);
        }

        var scheduled = page.Schedule(publishAt, edit.At);
        if (scheduled.IsFailure)
        {
            return scheduled;
        }

        var context = await contexts.CreateAsync(cancellationToken);
        var action = publishAt is null ? ActivityActions.PageUnscheduled : ActivityActions.PageScheduled;
        activity.Record(action, PageTargets.For(page, context.DefaultLanguage), edit);
        var issues = validator.ValidatePage(page.Draft, page.Identity, context, ValidationMode.Publish);
        return new PageChange(page, issues, Applied: true);
    }

    /// <summary>
    /// Publishes every page whose schedule is due. A page that cannot be published loses its
    /// schedule and the failure is recorded, so it is not retried every minute.
    /// </summary>
    public async Task<ScheduledPublication> PublishDueAsync(Edit edit, CancellationToken cancellationToken)
    {
        var due = await pages.ListDueAsync(edit.At, cancellationToken);
        if (due.Count == 0)
        {
            return new ScheduledPublication(0, 0);
        }

        var all = await pages.ListWithRoutesAsync(cancellationToken);
        var context = await contexts.CreateAsync(cancellationToken);
        var published = 0;
        foreach (var page in all.Where(candidate => due.Exists(duePage => duePage.Id == candidate.Id)))
        {
            var (_, change) = await PublishAsync(page, all, context, edit, cancellationToken);
            published += change.Applied ? 1 : 0;
            RecordIfFailed(change, context.DefaultLanguage, edit);

            // Nothing is saved until the run ends, so later pages must see this page's new routes here.
            context = context.WithLiveRoutes(
                page.Id, page.RouteKeys().Select(route => (route.Language, SiteRoutes.OwnSlug(route.Slug))), page.ParentId);
        }

        return new ScheduledPublication(published, due.Count - published);
    }

    private async Task<Result<PageChange>> PublishAsync(
        Page page, List<Page> all, DocumentValidationContext context, Edit edit, CancellationToken cancellationToken)
    {
        var issues = validator.ValidatePage(page.Draft, page.Identity, context, ValidationMode.Publish);
        if (issues.HasErrors())
        {
            return new PageChange(page, issues, Applied: false);
        }

        var publication = page.Publish(edit, all.Find(candidate => candidate.Id == page.ParentId));
        pages.AddVersion(PageVersion.Create(page, publication.Version, edit));
        IReadOnlyList<RouteChange> changes = [publication, .. all.Where(post => post.ParentId == page.Id).Select(post => post.FollowBlog(page))];
        var moves = changes.SelectMany(change => SiteRoutes.Moves(change, context.DefaultLanguage)).ToList();
        await redirects.ApplyAsync(moves, SiteRoutes.LivePaths(all, context.DefaultLanguage), edit, cancellationToken);
        activity.Record(ActivityActions.PagePublished, PageTargets.For(page, context.DefaultLanguage), edit);
        searchEngines.Notify(changes.SelectMany(change => SiteRoutes.TouchedPaths(change, context.DefaultLanguage)));
        return new PageChange(page, issues, Applied: true);
    }

    private void RecordIfFailed(PageChange change, string defaultLanguage, Edit edit)
    {
        if (change.Applied)
        {
            return;
        }

        change.Page.Schedule(null, edit.At);
        activity.Record(ActivityActions.PageScheduledPublishFailed, PageTargets.For(change.Page, defaultLanguage), edit);
    }
}

/// <summary>How many due pages were published, and how many could not be.</summary>
public sealed record ScheduledPublication(int Published, int Failed);
