using JV.ResultUtilities;
using JV.ResultUtilities.Exceptions;
using JV.ResultUtilities.ValidationMessage;

namespace Shared.Domain;

/// <summary>
/// Lets a caller route one specific failure (a not-found, a duplicate) to its own HTTP status before
/// the catch-all <c>ThrowIfFailure()</c> turns the rest into a 400.
/// </summary>
public static class ResultErrorMatching
{
    public static bool HasError(this ResultType result, ValidationKeyDefinition key) =>
        result.IsFailure && result.ValidationMessages.Any(message => message.TranslationKey == key.TranslationKey);

    /// <summary><c>ThrowIfFailure()</c> for any result, typed or not; the exception handler answers 400.</summary>
    public static void ThrowIfFailed(this ResultType result)
    {
        if (result.IsFailure)
        {
            throw new ResultException(result.ValidationMessages);
        }
    }
}
