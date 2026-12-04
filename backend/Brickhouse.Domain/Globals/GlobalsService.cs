using Brickhouse.Domain.Activity;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Publishing;
using JV.ResultUtilities;

namespace Brickhouse.Domain.Globals;

/// <summary>The outcome of an edit to the globals, as <see cref="Pages.PageChange"/> is for a page.</summary>
public sealed record GlobalsChange(SiteGlobals Globals, IReadOnlyList<Issue> Issues, bool Applied);

/// <summary>Editing, publishing and versioning the site-wide values.</summary>
public sealed class GlobalsService(
    IGlobalsRepository repository,
    DocumentValidator validator,
    DocumentValidationContextFactory contexts,
    ActivityLog activity)
{
    private static readonly ActivityTarget Target = new(ActivityTargets.Globals, null, "Globals");

    /// <summary>The globals with their draft's issues; an empty, unsaved draft before the seeder has run.</summary>
    public async Task<GlobalsChange> GetAsync(Edit edit, CancellationToken cancellationToken)
    {
        var globals = await repository.GetAsync(SiteGlobals.SingletonId, cancellationToken)
            ?? SiteGlobals.Create(new GlobalsDocument(), edit);
        return await WithIssuesAsync(globals, ValidationMode.Draft, applied: true, cancellationToken);
    }

    public async Task<Result<GlobalsChange>> SaveDraftAsync(
        int revision, GlobalsDocument document, Edit edit, CancellationToken cancellationToken)
    {
        var globals = await GetOrCreateAsync(edit, cancellationToken);
        if (revision != globals.Revision)
        {
            return Result.Error(ValidationKeys.Publishing.StaleRevision, globals.Revision);
        }

        var context = await contexts.CreateAsync(cancellationToken);
        var issues = validator.ValidateGlobals(document, context, ValidationMode.Draft);
        if (issues.HasErrors())
        {
            return new GlobalsChange(globals, issues, Applied: false);
        }

        globals.SaveDraft(revision, document, edit);
        repository.Save(globals);
        return new GlobalsChange(globals, issues, Applied: true);
    }

    public async Task<GlobalsChange> PublishAsync(Edit edit, CancellationToken cancellationToken)
    {
        var globals = await GetOrCreateAsync(edit, cancellationToken);
        var check = await WithIssuesAsync(globals, ValidationMode.Publish, applied: false, cancellationToken);
        if (check.Issues.HasErrors())
        {
            return check;
        }

        var version = globals.Publish(edit);
        repository.Save(globals);
        repository.AddVersion(GlobalsVersion.Create(globals, version, edit));
        activity.Record(ActivityActions.GlobalsPublished, Target, edit);
        return check with { Applied = true };
    }

    public async Task<Result<GlobalsChange>> DiscardAsync(Edit edit, CancellationToken cancellationToken)
    {
        var globals = await GetOrCreateAsync(edit, cancellationToken);
        var discarded = globals.Discard(edit);
        if (discarded.IsFailure)
        {
            return discarded;
        }

        activity.Record(ActivityActions.GlobalsDiscarded, Target, edit);
        return await WithIssuesAsync(globals, ValidationMode.Draft, applied: true, cancellationToken);
    }

    public async Task<Result<GlobalsChange>> RestoreVersionAsync(int number, Edit edit, CancellationToken cancellationToken)
    {
        var version = await repository.GetVersionNonTrackingAsync(number, cancellationToken);
        if (version is null)
        {
            return Result.Error(ValidationKeys.Publishing.VersionNotFound, number);
        }

        var globals = await GetOrCreateAsync(edit, cancellationToken);
        globals.RestoreDraft(version.Document, edit);
        repository.Save(globals);
        activity.Record(ActivityActions.GlobalsRestored, Target, edit);
        return await WithIssuesAsync(globals, ValidationMode.Draft, applied: true, cancellationToken);
    }

    private async Task<SiteGlobals> GetOrCreateAsync(Edit edit, CancellationToken cancellationToken)
    {
        var globals = await repository.GetAsync(SiteGlobals.SingletonId, cancellationToken);
        if (globals is not null)
        {
            return globals;
        }

        // Not saved here: a refused change must not leave an empty globals row behind.
        return SiteGlobals.Create(new GlobalsDocument(), edit);
    }

    private async Task<GlobalsChange> WithIssuesAsync(
        SiteGlobals globals, ValidationMode mode, bool applied, CancellationToken cancellationToken)
    {
        var context = await contexts.CreateAsync(cancellationToken);
        return new GlobalsChange(globals, validator.ValidateGlobals(globals.Draft, context, mode), applied);
    }
}
