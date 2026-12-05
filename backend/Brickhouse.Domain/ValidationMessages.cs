namespace Brickhouse.Domain;

/// <summary>
/// The English text of every <see cref="ValidationKeys"/> entry, as composite-format templates whose
/// placeholders follow the key's parameters in order. The API layer formats them into problem
/// responses; a test asserts that no key is missing.
/// </summary>
public static class ValidationMessages
{
    public static readonly IReadOnlyDictionary<string, string> English = new Dictionary<string, string>
    {
        [ValidationKeys.Language.CodeRequired.TranslationKey] = "A language code is required.",
        [ValidationKeys.Language.CodeInvalid.TranslationKey] =
            "'{0}' is not a valid language code. Use a lowercase ISO 639 code with an optional uppercase region, such as 'nl' or 'nl-BE'.",
        [ValidationKeys.Language.NameRequired.TranslationKey] = "A language name is required.",
        [ValidationKeys.Language.NameTooLong.TranslationKey] = "The language name may be at most {0} characters.",
        [ValidationKeys.Language.AlreadyExists.TranslationKey] = "A language with code '{0}' already exists.",
        [ValidationKeys.Language.NotFound.TranslationKey] = "No language with code '{0}' was found.",
        [ValidationKeys.Language.DefaultCannotBeUnpublished.TranslationKey] =
            "'{0}' is the default language and is always published.",
        [ValidationKeys.Language.DefaultCannotBeDeleted.TranslationKey] =
            "'{0}' is the default language and cannot be deleted. Make another language the default first.",
        [ValidationKeys.Media.FileRequired.TranslationKey] = "Choose a file to upload.",
        [ValidationKeys.Media.UnsupportedType.TranslationKey] = "Only JPEG, PNG and WebP images and MP4 and WebM videos can be uploaded.",
        [ValidationKeys.Media.TooLarge.TranslationKey] = "The file may be at most {0} MB.",
        [ValidationKeys.Media.ImageUnreadable.TranslationKey] = "The image could not be read; it may be damaged.",
        [ValidationKeys.Media.NotFound.TranslationKey] = "No media file with id {0} was found.",
        [ValidationKeys.Media.InUse.TranslationKey] = "The file is still used in {0} places; remove it there first.",
        [ValidationKeys.Media.FileNameRequired.TranslationKey] = "A file name is required.",
        [ValidationKeys.Media.FileNameTooLong.TranslationKey] = "The file name may be at most {0} characters.",
        [ValidationKeys.Media.FocalPointOutOfRange.TranslationKey] = "The focal point must lie between 0 and 1.",
        [ValidationKeys.Media.AltLanguageInvalid.TranslationKey] = "Alt texts are keyed by language code, such as 'nl'.",
        [ValidationKeys.Media.AltTooLong.TranslationKey] = "An alt text may be at most {0} characters.",
        [ValidationKeys.Publishing.StaleRevision.TranslationKey] =
            "Someone else changed this in the meantime (revision {0}). Reload to see their changes.",
        [ValidationKeys.Publishing.NothingPublished.TranslationKey] = "This has never been published, so there is nothing to go back to.",
        [ValidationKeys.Publishing.VersionNotFound.TranslationKey] = "There is no version {0}.",
        [ValidationKeys.Page.NotFound.TranslationKey] = "No page with id {0} was found.",
        [ValidationKeys.Page.TitleRequired.TranslationKey] = "A title is required.",
        [ValidationKeys.Page.TitleTooLong.TranslationKey] = "The title may be at most {0} characters.",
        [ValidationKeys.Page.HomeCannotBeDeleted.TranslationKey] = "The home page cannot be deleted.",
        [ValidationKeys.Page.ScheduleInPast.TranslationKey] = "Choose a moment in the future.",
        [ValidationKeys.Page.OrderMismatch.TranslationKey] = "List every page exactly once.",
        [ValidationKeys.Page.RedirectTargetInvalid.TranslationKey] = "Redirect to another existing page.",
        [ValidationKeys.Page.BlogPageInvalid.TranslationKey] =
            "An article belongs to an existing page that is not the home page or another article.",
        [ValidationKeys.Page.ParentNotAllowed.TranslationKey] = "Only an article belongs to a blog page.",
        [ValidationKeys.Page.HasPosts.TranslationKey] =
            "This page still holds {0} articles; delete them first.",
        [ValidationKeys.Redirect.FromPathInvalid.TranslationKey] = "Enter the old path, such as /oude-pagina.",
        [ValidationKeys.Redirect.ToPathInvalid.TranslationKey] = "Enter the new path, such as /nieuwe-pagina.",
        [ValidationKeys.Redirect.StatusCodeInvalid.TranslationKey] = "A redirect is permanent (301) or temporary (302).",
        [ValidationKeys.Redirect.PointsToItself.TranslationKey] = "A redirect cannot point to itself.",
        [ValidationKeys.Redirect.CreatesLoop.TranslationKey] = "This would make a loop through {0}.",
        [ValidationKeys.Redirect.FromPathIsLivePage.TranslationKey] = "A live page has this address; it cannot be redirected.",
        [ValidationKeys.Redirect.AlreadyExists.TranslationKey] = "There already is a redirect from {0}.",
        [ValidationKeys.Redirect.NotFound.TranslationKey] = "No redirect with id {0} was found.",
        [ValidationKeys.Translation.NotConfigured.TranslationKey] = "Machine translation is not configured.",
        [ValidationKeys.Translation.TooManyTexts.TranslationKey] = "Translate at most {0} texts at once.",
        [ValidationKeys.Translation.LanguageInvalid.TranslationKey] = "Translate between two different language codes.",
        [ValidationKeys.Translation.Failed.TranslationKey] = "The translation service did not answer; try again later.",
        [ValidationKeys.Contact.NameRequired.TranslationKey] = "Enter your name.",
        [ValidationKeys.Contact.NameTooLong.TranslationKey] = "The name may be at most {0} characters.",
        [ValidationKeys.Contact.NameInvalid.TranslationKey] = "The name may not contain line breaks or control characters.",
        [ValidationKeys.Contact.EmailRequired.TranslationKey] = "Enter your email address.",
        [ValidationKeys.Contact.EmailInvalid.TranslationKey] = "Enter a valid email address, such as name@example.com.",
        [ValidationKeys.Contact.EmailTooLong.TranslationKey] = "The email address may be at most {0} characters.",
        [ValidationKeys.Contact.PhoneTooLong.TranslationKey] = "The phone number may be at most {0} characters.",
        [ValidationKeys.Contact.PhoneInvalid.TranslationKey] = "The phone number may not contain line breaks or control characters.",
        [ValidationKeys.Contact.MessageRequired.TranslationKey] = "Enter a message.",
        [ValidationKeys.Contact.MessageTooLong.TranslationKey] = "The message may be at most {0} characters.",
        [ValidationKeys.Contact.MessageInvalid.TranslationKey] =
            "The message may not contain control characters other than line breaks and tabs.",
        [ValidationKeys.Contact.LanguageInvalid.TranslationKey] = "The language is a language code, such as 'nl' or 'nl-BE'.",
        [ValidationKeys.Contact.PagePathInvalid.TranslationKey] = "The page is a site path, such as /contact.",
        [ValidationKeys.Contact.NotFound.TranslationKey] = "No contact request with id {0} was found.",
        [ValidationKeys.Contact.RetryNotAllowed.TranslationKey] = "Only a failed contact request can be sent again; this one is {0}.",
        [ValidationKeys.ContactEmail.SubjectRequired.TranslationKey] = "A subject is required.",
        [ValidationKeys.ContactEmail.SubjectTooLong.TranslationKey] = "The subject may be at most {0} characters.",
        [ValidationKeys.ContactEmail.HtmlRequired.TranslationKey] = "The e-mail needs HTML.",
        [ValidationKeys.ContactEmail.HtmlTooLong.TranslationKey] = "The HTML may be at most {0} characters.",
        [ValidationKeys.ContactEmail.SubjectPlaceholderUnknown.TranslationKey] =
            "{0} is not a placeholder. Use name, email, phone, message, time, page or language in double braces.",
        [ValidationKeys.ContactEmail.LanguageUnknown.TranslationKey] = "'{0}' is not one of the site's languages.",
        [ValidationKeys.ContactEmail.NotSaved.TranslationKey] = "Save the automatic reply in '{0}' before sending a test e-mail.",
    };
}
