using Brickhouse.Domain.Activity;
using Brickhouse.Domain.Languages;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Publishing;
using JV.ResultUtilities;

namespace Brickhouse.Domain.Redirects;

/// <summary>
/// Redirects editors manage. A from-path is unique and never a live page path; a redirect never
/// points to itself or closes a loop through other redirects.
/// </summary>
public sealed class RedirectService(
    IRedirectRepository repository, IPageRepository pages, ILanguageRepository languages, ActivityLog activity)
{
    public async Task<Result<Redirect>> CreateAsync(RedirectRule rule, Edit edit, CancellationToken cancellationToken)
    {
        var (valid, normalized) = Redirect.Normalize(rule);
        if (valid.IsFailure)
        {
            return valid;
        }

        var check = await CheckAsync(normalized, excludingId: null, cancellationToken);
        if (check.IsFailure)
        {
            return check;
        }

        var (created, redirect) = Redirect.Create(normalized, isAutomatic: false, edit);
        if (created.IsFailure)
        {
            return created;
        }

        repository.Save(redirect);
        activity.Record(ActivityActions.RedirectCreated, Target(redirect), edit);
        return redirect;
    }

    public async Task<Result<Redirect>> UpdateAsync(Guid id, RedirectRule rule, Edit edit, CancellationToken cancellationToken)
    {
        var redirect = await repository.GetAsync(id, cancellationToken);
        if (redirect is null)
        {
            return Result.Error(ValidationKeys.Redirect.NotFound, id);
        }

        var (valid, normalized) = Redirect.Normalize(rule);
        if (valid.IsFailure)
        {
            return valid;
        }

        var check = await CheckAsync(normalized, id, cancellationToken);
        if (check.IsFailure)
        {
            return check;
        }

        redirect.Update(normalized, edit.At);
        activity.Record(ActivityActions.RedirectUpdated, Target(redirect), edit);
        return redirect;
    }

    public async Task<Result> DeleteAsync(Guid id, Edit edit, CancellationToken cancellationToken)
    {
        var redirect = await repository.GetAsync(id, cancellationToken);
        if (redirect is null)
        {
            return Result.Error(ValidationKeys.Redirect.NotFound, id);
        }

        repository.Delete(redirect);
        activity.Record(ActivityActions.RedirectDeleted, Target(redirect), edit);
        return Result.Ok();
    }

    /// <summary>The path a loop would close through, or null when following the redirects ends somewhere.</summary>
    public static string? FindLoop(RedirectRule rule, IEnumerable<Redirect> others)
    {
        var next = others.ToDictionary(redirect => redirect.FromPath, redirect => redirect.ToPath, StringComparer.Ordinal);
        var visited = new HashSet<string>(StringComparer.Ordinal) { rule.FromPath };
        var current = rule.ToPath;
        while (next.TryGetValue(current, out var target))
        {
            if (!visited.Add(current) || target == rule.FromPath)
            {
                return current;
            }

            current = target;
        }

        return null;
    }

    private async Task<Result> CheckAsync(RedirectRule rule, Guid? excludingId, CancellationToken cancellationToken)
    {
        var others = (await repository.GetAllAsync(cancellationToken)).Where(redirect => redirect.Id != excludingId).ToList();
        if (others.Exists(redirect => redirect.FromPath == rule.FromPath))
        {
            return Result.Error(ValidationKeys.Redirect.AlreadyExists, rule.FromPath);
        }

        if ((await LivePathsAsync(cancellationToken)).Contains(rule.FromPath))
        {
            return Result.Error(ValidationKeys.Redirect.FromPathIsLivePage);
        }

        var loop = FindLoop(rule, others);
        return loop is null ? Result.Ok() : Result.Error(ValidationKeys.Redirect.CreatesLoop, loop);
    }

    private async Task<IReadOnlySet<string>> LivePathsAsync(CancellationToken cancellationToken)
    {
        var allLanguages = await languages.GetAllNonTrackingAsync(cancellationToken);
        var defaultLanguage = allLanguages.Find(language => language.IsDefault)?.Code ?? string.Empty;
        var published = await pages.ListPublishedNonTrackingAsync(cancellationToken);
        return SiteRoutes.LivePaths(published, defaultLanguage);
    }

    private static ActivityTarget Target(Redirect redirect) =>
        new(ActivityTargets.Redirect, redirect.Id, $"{redirect.FromPath} → {redirect.ToPath}");
}
