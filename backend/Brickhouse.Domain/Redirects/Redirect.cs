using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Publishing;
using JV.ResultUtilities;
using Shared.Domain;

namespace Brickhouse.Domain.Redirects;

/// <summary>
/// Sends an old path somewhere else. Automatic redirects are created when a published slug changes
/// or a page is deleted with a replacement; editors manage the rest.
/// </summary>
public sealed class Redirect : Entity
{
    public const int Permanent = 301;
    public const int Temporary = 302;

    public string FromPath { get; private set; } = string.Empty;
    public string ToPath { get; private set; } = string.Empty;
    public int StatusCode { get; private set; }
    public bool IsAutomatic { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public string CreatedBy { get; private set; } = string.Empty;
    public DateTime? UpdatedAt { get; private set; }
    public long HitCount { get; private set; }
    public DateTime? LastHitAt { get; private set; }

    private Redirect()
    {
    }

    public static Result<Redirect> Create(RedirectRule rule, bool isAutomatic, Edit edit)
    {
        var (validation, normalized) = Normalize(rule);
        if (validation.IsFailure)
        {
            return validation;
        }

        return new Redirect
        {
            Id = Guid.CreateVersion7(),
            FromPath = normalized.FromPath,
            ToPath = normalized.ToPath,
            StatusCode = normalized.StatusCode,
            IsAutomatic = isAutomatic,
            CreatedAt = edit.At,
            CreatedBy = edit.User,
        };
    }

    public Result Update(RedirectRule rule, DateTime now)
    {
        var (validation, normalized) = Normalize(rule);
        if (validation.IsFailure)
        {
            return validation;
        }

        FromPath = normalized.FromPath;
        ToPath = normalized.ToPath;
        StatusCode = normalized.StatusCode;
        IsAutomatic = false;
        UpdatedAt = now;
        return Result.Ok();
    }

    /// <summary>Points the redirect at a page's new path, so a slug change never makes a chain.</summary>
    public void Retarget(string toPath, DateTime now)
    {
        ToPath = toPath;
        UpdatedAt = now;
    }

    /// <summary>Validates and normalises a rule: both paths canonical, 301 or 302, not to itself.</summary>
    public static Result<RedirectRule> Normalize(RedirectRule rule)
    {
        var (fromResult, fromPath) = SitePaths.Normalize(rule.FromPath, ValidationKeys.Redirect.FromPathInvalid);
        var (toResult, toPath) = SitePaths.Normalize(rule.ToPath, ValidationKeys.Redirect.ToPathInvalid);
        var paths = Result.Ok().Merge(fromResult).Merge(toResult);
        if (paths.IsFailure)
        {
            return paths;
        }

        if (rule.StatusCode is not (Permanent or Temporary))
        {
            return Result.Error(ValidationKeys.Redirect.StatusCodeInvalid);
        }

        if (fromPath == toPath)
        {
            return Result.Error(ValidationKeys.Redirect.PointsToItself);
        }

        return new RedirectRule(fromPath, toPath, rule.StatusCode);
    }
}

public sealed record RedirectRule(string FromPath, string ToPath, int StatusCode);
