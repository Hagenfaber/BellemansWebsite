using JV.ResultUtilities;

namespace Brickhouse.Domain.Languages;

/// <summary>
/// Language management. Owns the rules that span more than one language: codes are unique and
/// exactly one language is the default.
/// </summary>
/// <remarks>
/// The single default is enforced here rather than by a partial unique index: switching the default
/// updates two rows in one save, and a per-row unique check would reject whichever update Postgres
/// applied first.
/// </remarks>
public sealed class LanguageService(ILanguageRepository languages, TimeProvider time)
{
    public async Task<Result<Language>> CreateAsync(string? code, string? name, CancellationToken cancellationToken)
    {
        var (result, language) = Language.Create(code, name, Now());
        if (result.IsFailure)
        {
            return result;
        }

        if (await languages.ExistsByCodeAsync(language.Code, cancellationToken))
        {
            return Result.Error(ValidationKeys.Language.AlreadyExists, language.Code);
        }

        languages.Save(language);
        return language;
    }

    public async Task<Result<Language>> UpdateAsync(
        string code, string? name, bool isPublished, CancellationToken cancellationToken)
    {
        var language = await languages.GetByCodeAsync(code, cancellationToken);
        if (language is null)
        {
            return NotFound(code);
        }

        var now = Now();
        var rename = language.Rename(name, now);
        if (rename.IsFailure)
        {
            return rename;
        }

        var publication = ApplyPublication(language, isPublished, now);
        if (publication.IsFailure)
        {
            return publication;
        }

        return language;
    }

    /// <summary>Makes the language the default (which publishes it) and revokes the previous default.</summary>
    public async Task<Result<Language>> SetDefaultAsync(string code, CancellationToken cancellationToken)
    {
        var all = await languages.GetAllAsync(cancellationToken);
        var target = all.Find(language => language.Code == code);
        if (target is null)
        {
            return NotFound(code);
        }

        var now = Now();
        foreach (var previous in all.Where(language => language.IsDefault && language != target))
        {
            previous.RevokeDefault(now);
        }

        target.MakeDefault(now);
        return target;
    }

    /// <summary>Deletes the language; the database cascades the delete to its translations.</summary>
    public async Task<Result> DeleteAsync(string code, CancellationToken cancellationToken)
    {
        var language = await languages.GetByCodeAsync(code, cancellationToken);
        if (language is null)
        {
            return NotFound(code);
        }

        var deletable = language.EnsureDeletable();
        if (deletable.IsFailure)
        {
            return deletable;
        }

        languages.Delete(language);
        return Result.Ok();
    }

    private static Result ApplyPublication(Language language, bool isPublished, DateTime now)
    {
        if (!isPublished)
        {
            return language.Unpublish(now);
        }

        language.Publish(now);
        return Result.Ok();
    }

    private static Result NotFound(string code) => Result.Error(ValidationKeys.Language.NotFound, code);

    private DateTime Now() => time.GetUtcNow().UtcDateTime;
}
