using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Publishing;

namespace Brickhouse.Domain.Redirects;

/// <summary>
/// Keeps redirects in step with the pages: an old path moves to the new one with a permanent
/// redirect, redirects that pointed at the old path are repointed (so there are never chains), and a
/// redirect whose from-path is a live page again is removed.
/// </summary>
public sealed class RedirectAutomation(IRedirectRepository repository)
{
    public async Task ApplyAsync(
        IReadOnlyList<PathMove> moves, IReadOnlySet<string> livePaths, Edit edit, CancellationToken cancellationToken)
    {
        var redirects = await repository.GetAllAsync(cancellationToken);
        foreach (var shadowed in redirects.Where(redirect => livePaths.Contains(redirect.FromPath)).ToList())
        {
            Remove(redirects, shadowed);
        }

        foreach (var move in moves)
        {
            Apply(redirects, move, edit);
        }
    }

    private void Apply(List<Redirect> redirects, PathMove move, Edit edit)
    {
        foreach (var pointing in redirects.Where(redirect => redirect.ToPath == move.From).ToList())
        {
            Repoint(redirects, pointing, move.To, edit);
        }

        var existing = redirects.Find(redirect => redirect.FromPath == move.From);
        if (existing is not null)
        {
            Repoint(redirects, existing, move.To, edit);
            return;
        }

        var (created, redirect) = Redirect.Create(new RedirectRule(move.From, move.To, Redirect.Permanent), isAutomatic: true, edit);
        if (created.IsSuccessful)
        {
            repository.Save(redirect);
            redirects.Add(redirect);
        }
    }

    private void Repoint(List<Redirect> redirects, Redirect redirect, string toPath, Edit edit)
    {
        if (redirect.FromPath == toPath)
        {
            Remove(redirects, redirect);
            return;
        }

        redirect.Retarget(toPath, edit.At);
    }

    private void Remove(List<Redirect> redirects, Redirect redirect)
    {
        repository.Delete(redirect);
        redirects.Remove(redirect);
    }
}
