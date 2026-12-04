using System.Text.RegularExpressions;
using JV.ResultUtilities;
using Shared.Domain;

namespace Brickhouse.Domain.Languages;

/// <summary>
/// A language the site can be shown in. Exactly one language is the default: it has no URL prefix,
/// supplies the fallback for every missing translation, is always published and cannot be deleted.
/// Which language is the default is decided across all languages by <see cref="LanguageService"/>.
/// </summary>
public sealed partial class Language : Entity
{
    /// <summary>The longest code the pattern allows: three letters, a hyphen and a region.</summary>
    public const int CodeMaxLength = 6;
    public const int NameMaxLength = 100;

    public string Code { get; private set; } = string.Empty;
    public string Name { get; private set; } = string.Empty;
    public bool IsDefault { get; private set; }
    public bool IsPublished { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime? UpdatedAt { get; private set; }

    private Language()
    {
    }

    private Language(string code, string name, DateTime now)
    {
        Id = Guid.CreateVersion7();
        Code = code;
        Name = name;
        CreatedAt = now;
    }

    /// <summary>Creates an unpublished, non-default language.</summary>
    public static Result<Language> Create(string? code, string? name, DateTime now)
    {
        var codeValidation = ValidateCode(code);
        if (codeValidation.IsFailure)
        {
            return codeValidation;
        }

        var nameValidation = ValidateName(name);
        if (nameValidation.IsFailure)
        {
            return nameValidation;
        }

        return new Language(code!, name!.Trim(), now);
    }

    public Result Rename(string? name, DateTime now)
    {
        var validation = ValidateName(name);
        if (validation.IsFailure)
        {
            return validation;
        }

        Name = name!.Trim();
        UpdatedAt = now;
        return Result.Ok();
    }

    public void Publish(DateTime now)
    {
        IsPublished = true;
        UpdatedAt = now;
    }

    public Result Unpublish(DateTime now)
    {
        if (IsDefault)
        {
            return Result.Error(ValidationKeys.Language.DefaultCannotBeUnpublished, Code);
        }

        IsPublished = false;
        UpdatedAt = now;
        return Result.Ok();
    }

    /// <summary>Makes this the default language, which also publishes it.</summary>
    public void MakeDefault(DateTime now)
    {
        IsDefault = true;
        IsPublished = true;
        UpdatedAt = now;
    }

    public void RevokeDefault(DateTime now)
    {
        IsDefault = false;
        UpdatedAt = now;
    }

    /// <summary>Whether <paramref name="code"/> is a lowercase ISO 639 code with an optional uppercase region.</summary>
    public static bool IsValidCode(string? code) => code is not null && CodePattern().IsMatch(code);

    public Result EnsureDeletable() =>
        IsDefault
            ? Result.Error(ValidationKeys.Language.DefaultCannotBeDeleted, Code)
            : Result.Ok();

    private static Result ValidateCode(string? code)
    {
        if (string.IsNullOrWhiteSpace(code))
        {
            return Result.Error(ValidationKeys.Language.CodeRequired);
        }

        if (!CodePattern().IsMatch(code))
        {
            return Result.Error(ValidationKeys.Language.CodeInvalid, code);
        }

        return Result.Ok();
    }

    private static Result ValidateName(string? name)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            return Result.Error(ValidationKeys.Language.NameRequired);
        }

        if (name.Trim().Length > NameMaxLength)
        {
            return Result.Error(ValidationKeys.Language.NameTooLong, NameMaxLength);
        }

        return Result.Ok();
    }

    [GeneratedRegex("^[a-z]{2,3}(-[A-Z]{2})?$")]
    private static partial Regex CodePattern();
}
