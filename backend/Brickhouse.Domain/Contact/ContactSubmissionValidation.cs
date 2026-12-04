using System.Text.RegularExpressions;
using Brickhouse.Domain.Pages;
using JV.ResultUtilities;
using JV.ResultUtilities.Extensions;

namespace Brickhouse.Domain.Contact;

/// <summary>
/// Checks a contact form submission and reports every field at once, so the website can mark all of
/// them. Texts are trimmed, a blank phone number is none, and the page path is normalised.
/// </summary>
public static partial class ContactSubmissionValidation
{
    public static Result<ContactSubmission> Validate(ContactSubmission submission)
    {
        var trimmed = Trim(submission);
        var (pagePathResult, pagePath) = SitePaths.Normalize(trimmed.PagePath, ValidationKeys.Contact.PagePathInvalid);
        var result = new[]
        {
            ValidateName(trimmed.Name!),
            ValidateEmail(trimmed.Email!),
            ValidatePhone(trimmed.Phone),
            ValidateMessage(trimmed.Message!),
            ValidateLanguage(trimmed.Language!),
            pagePathResult,
        }.MergeResults();
        if (result.IsFailure)
        {
            return result;
        }

        return trimmed with { PagePath = pagePath };
    }

    private static ContactSubmission Trim(ContactSubmission submission) => new(
        (submission.Name ?? string.Empty).Trim(),
        (submission.Email ?? string.Empty).Trim(),
        string.IsNullOrWhiteSpace(submission.Phone) ? null : submission.Phone.Trim(),
        (submission.Message ?? string.Empty).Trim(),
        (submission.Language ?? string.Empty).Trim(),
        submission.PagePath);

    private static Result ValidateName(string name)
    {
        if (name.Length == 0)
        {
            return Result.Error(ValidationKeys.Contact.NameRequired);
        }

        if (name.Length > ContactRequest.NameMaxLength)
        {
            return Result.Error(ValidationKeys.Contact.NameTooLong, ContactRequest.NameMaxLength);
        }

        return name.Any(char.IsControl) ? Result.Error(ValidationKeys.Contact.NameInvalid) : Result.Ok();
    }

    private static Result ValidateEmail(string email)
    {
        if (email.Length == 0)
        {
            return Result.Error(ValidationKeys.Contact.EmailRequired);
        }

        if (email.Length > ContactRequest.EmailMaxLength)
        {
            return Result.Error(ValidationKeys.Contact.EmailTooLong, ContactRequest.EmailMaxLength);
        }

        return EmailPattern().IsMatch(email) ? Result.Ok() : Result.Error(ValidationKeys.Contact.EmailInvalid);
    }

    private static Result ValidatePhone(string? phone)
    {
        if (phone is null)
        {
            return Result.Ok();
        }

        if (phone.Length > ContactRequest.PhoneMaxLength)
        {
            return Result.Error(ValidationKeys.Contact.PhoneTooLong, ContactRequest.PhoneMaxLength);
        }

        return phone.Any(char.IsControl) ? Result.Error(ValidationKeys.Contact.PhoneInvalid) : Result.Ok();
    }

    private static Result ValidateMessage(string message)
    {
        if (message.Length == 0)
        {
            return Result.Error(ValidationKeys.Contact.MessageRequired);
        }

        if (message.Length > ContactRequest.MessageMaxLength)
        {
            return Result.Error(ValidationKeys.Contact.MessageTooLong, ContactRequest.MessageMaxLength);
        }

        return message.Any(IsForbiddenInMessage) ? Result.Error(ValidationKeys.Contact.MessageInvalid) : Result.Ok();
    }

    private static Result ValidateLanguage(string language) =>
        Languages.Language.IsValidCode(language) ? Result.Ok() : Result.Error(ValidationKeys.Contact.LanguageInvalid);

    /// <summary>Line breaks and tabs belong in a message; other control characters (NUL above all) do not.</summary>
    private static bool IsForbiddenInMessage(char character) =>
        char.IsControl(character) && character is not ('\n' or '\r' or '\t');

    /// <summary>
    /// The address syntax browsers accept for <c>type="email"</c> (WHATWG), with a dot required in the
    /// domain: no spaces, angle brackets or display names, so the address is safe as a Reply-To.
    /// </summary>
    [GeneratedRegex("""^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$""")]
    private static partial Regex EmailPattern();
}
