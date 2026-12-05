using JV.ResultUtilities.Extensions;
using JV.ResultUtilities.ValidationMessage;

namespace Brickhouse.Domain;

/// <summary>
/// Every failure the domain can report, one nested class per entity. The key strings
/// (<c>Entity.ErrorName</c>) are part of the API contract: they appear in
/// <c>validationKeys</c> on every problem response, and <see cref="ValidationMessages"/> holds the
/// English text for each. A field name routes the message to that request field in a 400.
/// </summary>
public static class ValidationKeys
{
    public static class Language
    {
        private const string Base = "Language";
        private const string CodeField = "code";
        private const string NameField = "name";
        private const string IsPublishedField = "isPublished";

        public static readonly ValidationKeyDefinition CodeRequired =
            ValidationKeyDefinition.Create($"{Base}.CodeRequired")
                .WithFieldName(CodeField);

        public static readonly ValidationKeyDefinition CodeInvalid =
            ValidationKeyDefinition.Create($"{Base}.CodeInvalid")
                .WithStringParameter("code")
                .WithFieldName(CodeField);

        public static readonly ValidationKeyDefinition NameRequired =
            ValidationKeyDefinition.Create($"{Base}.NameRequired")
                .WithFieldName(NameField);

        public static readonly ValidationKeyDefinition NameTooLong =
            ValidationKeyDefinition.Create($"{Base}.NameTooLong")
                .WithIntParameter("max")
                .WithFieldName(NameField);

        public static readonly ValidationKeyDefinition AlreadyExists =
            ValidationKeyDefinition.Create($"{Base}.AlreadyExists")
                .WithStringParameter("code")
                .WithFieldName(CodeField);

        public static readonly ValidationKeyDefinition NotFound =
            ValidationKeyDefinition.Create($"{Base}.NotFound")
                .WithStringParameter("code");

        public static readonly ValidationKeyDefinition DefaultCannotBeUnpublished =
            ValidationKeyDefinition.Create($"{Base}.DefaultCannotBeUnpublished")
                .WithStringParameter("code")
                .WithFieldName(IsPublishedField);

        public static readonly ValidationKeyDefinition DefaultCannotBeDeleted =
            ValidationKeyDefinition.Create($"{Base}.DefaultCannotBeDeleted")
                .WithStringParameter("code");
    }

    public static class Media
    {
        private const string Base = "Media";
        private const string FileField = "file";

        public static readonly ValidationKeyDefinition FileRequired =
            ValidationKeyDefinition.Create($"{Base}.FileRequired")
                .WithFieldName(FileField);

        public static readonly ValidationKeyDefinition UnsupportedType =
            ValidationKeyDefinition.Create($"{Base}.UnsupportedType")
                .WithFieldName(FileField);

        public static readonly ValidationKeyDefinition TooLarge =
            ValidationKeyDefinition.Create($"{Base}.TooLarge")
                .WithIntParameter("maxMegabytes")
                .WithFieldName(FileField);

        public static readonly ValidationKeyDefinition ImageUnreadable =
            ValidationKeyDefinition.Create($"{Base}.ImageUnreadable")
                .WithFieldName(FileField);

        public static readonly ValidationKeyDefinition NotFound =
            ValidationKeyDefinition.Create($"{Base}.NotFound")
                .WithGuidParameter("id");

        public static readonly ValidationKeyDefinition InUse =
            ValidationKeyDefinition.Create($"{Base}.InUse")
                .WithIntParameter("usageCount");

        public static readonly ValidationKeyDefinition FileNameRequired =
            ValidationKeyDefinition.Create($"{Base}.FileNameRequired")
                .WithFieldName("fileName");

        public static readonly ValidationKeyDefinition FileNameTooLong =
            ValidationKeyDefinition.Create($"{Base}.FileNameTooLong")
                .WithIntParameter("max")
                .WithFieldName("fileName");

        public static readonly ValidationKeyDefinition FocalPointOutOfRange =
            ValidationKeyDefinition.Create($"{Base}.FocalPointOutOfRange")
                .WithFieldName("focalX");

        public static readonly ValidationKeyDefinition AltLanguageInvalid =
            ValidationKeyDefinition.Create($"{Base}.AltLanguageInvalid")
                .WithFieldName("alt");

        public static readonly ValidationKeyDefinition AltTooLong =
            ValidationKeyDefinition.Create($"{Base}.AltTooLong")
                .WithIntParameter("max")
                .WithFieldName("alt");
    }

    public static class Publishing
    {
        private const string Base = "Publishing";

        /// <summary>The draft changed since the editor loaded it; the parameter is the current revision.</summary>
        public static readonly ValidationKeyDefinition StaleRevision =
            ValidationKeyDefinition.Create($"{Base}.StaleRevision")
                .WithIntParameter("currentRevision")
                .WithFieldName("revision");

        public static readonly ValidationKeyDefinition NothingPublished =
            ValidationKeyDefinition.Create($"{Base}.NothingPublished");

        public static readonly ValidationKeyDefinition VersionNotFound =
            ValidationKeyDefinition.Create($"{Base}.VersionNotFound")
                .WithIntParameter("number");
    }

    public static class Page
    {
        private const string Base = "Page";

        public static readonly ValidationKeyDefinition NotFound =
            ValidationKeyDefinition.Create($"{Base}.NotFound")
                .WithGuidParameter("id");

        public static readonly ValidationKeyDefinition TitleRequired =
            ValidationKeyDefinition.Create($"{Base}.TitleRequired")
                .WithFieldName("title");

        public static readonly ValidationKeyDefinition TitleTooLong =
            ValidationKeyDefinition.Create($"{Base}.TitleTooLong")
                .WithIntParameter("max")
                .WithFieldName("title");

        public static readonly ValidationKeyDefinition HomeCannotBeDeleted =
            ValidationKeyDefinition.Create($"{Base}.HomeCannotBeDeleted");

        public static readonly ValidationKeyDefinition ScheduleInPast =
            ValidationKeyDefinition.Create($"{Base}.ScheduleInPast")
                .WithFieldName("publishAt");

        public static readonly ValidationKeyDefinition OrderMismatch =
            ValidationKeyDefinition.Create($"{Base}.OrderMismatch")
                .WithFieldName("pageIds");

        public static readonly ValidationKeyDefinition RedirectTargetInvalid =
            ValidationKeyDefinition.Create($"{Base}.RedirectTargetInvalid")
                .WithFieldName("redirectToPageId");

        public static readonly ValidationKeyDefinition BlogPageInvalid =
            ValidationKeyDefinition.Create($"{Base}.BlogPageInvalid")
                .WithFieldName("parentId");

        public static readonly ValidationKeyDefinition ParentNotAllowed =
            ValidationKeyDefinition.Create($"{Base}.ParentNotAllowed")
                .WithFieldName("parentId");

        public static readonly ValidationKeyDefinition HasPosts =
            ValidationKeyDefinition.Create($"{Base}.HasPosts")
                .WithIntParameter("count");
    }

    public static class Redirect
    {
        private const string Base = "Redirect";

        public static readonly ValidationKeyDefinition FromPathInvalid =
            ValidationKeyDefinition.Create($"{Base}.FromPathInvalid")
                .WithFieldName("fromPath");

        public static readonly ValidationKeyDefinition ToPathInvalid =
            ValidationKeyDefinition.Create($"{Base}.ToPathInvalid")
                .WithFieldName("toPath");

        public static readonly ValidationKeyDefinition StatusCodeInvalid =
            ValidationKeyDefinition.Create($"{Base}.StatusCodeInvalid")
                .WithFieldName("statusCode");

        public static readonly ValidationKeyDefinition PointsToItself =
            ValidationKeyDefinition.Create($"{Base}.PointsToItself")
                .WithFieldName("toPath");

        public static readonly ValidationKeyDefinition CreatesLoop =
            ValidationKeyDefinition.Create($"{Base}.CreatesLoop")
                .WithStringParameter("path")
                .WithFieldName("toPath");

        public static readonly ValidationKeyDefinition FromPathIsLivePage =
            ValidationKeyDefinition.Create($"{Base}.FromPathIsLivePage")
                .WithFieldName("fromPath");

        public static readonly ValidationKeyDefinition AlreadyExists =
            ValidationKeyDefinition.Create($"{Base}.AlreadyExists")
                .WithStringParameter("fromPath")
                .WithFieldName("fromPath");

        public static readonly ValidationKeyDefinition NotFound =
            ValidationKeyDefinition.Create($"{Base}.NotFound")
                .WithGuidParameter("id");
    }

    public static class Translation
    {
        private const string Base = "Translation";

        public static readonly ValidationKeyDefinition NotConfigured =
            ValidationKeyDefinition.Create($"{Base}.NotConfigured");

        public static readonly ValidationKeyDefinition TooManyTexts =
            ValidationKeyDefinition.Create($"{Base}.TooManyTexts")
                .WithIntParameter("max")
                .WithFieldName("texts");

        public static readonly ValidationKeyDefinition LanguageInvalid =
            ValidationKeyDefinition.Create($"{Base}.LanguageInvalid")
                .WithFieldName("targetLanguage");

        public static readonly ValidationKeyDefinition Failed =
            ValidationKeyDefinition.Create($"{Base}.Failed");
    }

    /// <summary>
    /// The contact form. Field keys read <c>contact.&lt;field&gt;.&lt;rule&gt;</c>, a contract with the
    /// website, which shows its own text for each from content.
    /// </summary>
    public static class Contact
    {
        private const string Base = "contact";
        private const string NameField = "name";
        private const string EmailField = "email";
        private const string PhoneField = "phone";
        private const string MessageField = "message";
        private const string LanguageField = "language";
        private const string PagePathField = "pagePath";
        private const string MaxParameter = "max";

        public static readonly ValidationKeyDefinition NameRequired =
            ValidationKeyDefinition.Create($"{Base}.{NameField}.required")
                .WithFieldName(NameField);

        public static readonly ValidationKeyDefinition NameTooLong =
            ValidationKeyDefinition.Create($"{Base}.{NameField}.tooLong")
                .WithIntParameter(MaxParameter)
                .WithFieldName(NameField);

        public static readonly ValidationKeyDefinition NameInvalid =
            ValidationKeyDefinition.Create($"{Base}.{NameField}.invalid")
                .WithFieldName(NameField);

        public static readonly ValidationKeyDefinition EmailRequired =
            ValidationKeyDefinition.Create($"{Base}.{EmailField}.required")
                .WithFieldName(EmailField);

        public static readonly ValidationKeyDefinition EmailInvalid =
            ValidationKeyDefinition.Create($"{Base}.{EmailField}.invalid")
                .WithFieldName(EmailField);

        public static readonly ValidationKeyDefinition EmailTooLong =
            ValidationKeyDefinition.Create($"{Base}.{EmailField}.tooLong")
                .WithIntParameter(MaxParameter)
                .WithFieldName(EmailField);

        public static readonly ValidationKeyDefinition PhoneTooLong =
            ValidationKeyDefinition.Create($"{Base}.{PhoneField}.tooLong")
                .WithIntParameter(MaxParameter)
                .WithFieldName(PhoneField);

        public static readonly ValidationKeyDefinition PhoneInvalid =
            ValidationKeyDefinition.Create($"{Base}.{PhoneField}.invalid")
                .WithFieldName(PhoneField);

        public static readonly ValidationKeyDefinition MessageRequired =
            ValidationKeyDefinition.Create($"{Base}.{MessageField}.required")
                .WithFieldName(MessageField);

        public static readonly ValidationKeyDefinition MessageTooLong =
            ValidationKeyDefinition.Create($"{Base}.{MessageField}.tooLong")
                .WithIntParameter(MaxParameter)
                .WithFieldName(MessageField);

        public static readonly ValidationKeyDefinition MessageInvalid =
            ValidationKeyDefinition.Create($"{Base}.{MessageField}.invalid")
                .WithFieldName(MessageField);

        public static readonly ValidationKeyDefinition LanguageInvalid =
            ValidationKeyDefinition.Create($"{Base}.{LanguageField}.invalid")
                .WithFieldName(LanguageField);

        public static readonly ValidationKeyDefinition PagePathInvalid =
            ValidationKeyDefinition.Create($"{Base}.{PagePathField}.invalid")
                .WithFieldName(PagePathField);

        public static readonly ValidationKeyDefinition NotFound =
            ValidationKeyDefinition.Create($"{Base}.notFound")
                .WithGuidParameter("id");

        public static readonly ValidationKeyDefinition RetryNotAllowed =
            ValidationKeyDefinition.Create($"{Base}.retryNotAllowed")
                .WithStringParameter("status");
    }

    /// <summary>
    /// The contact e-mail templates. Keys read <c>contactEmail.&lt;field&gt;.&lt;rule&gt;</c>; an unknown
    /// placeholder has one key, routed to the field it is in.
    /// </summary>
    public static class ContactEmail
    {
        private const string Base = "contactEmail";
        private const string SubjectField = "subject";
        private const string HtmlField = "html";
        private const string LanguageField = "languageCode";
        private const string MaxParameter = "max";
        private const string PlaceholderUnknownKey = $"{Base}.placeholder.unknown";

        public static readonly ValidationKeyDefinition SubjectRequired =
            ValidationKeyDefinition.Create($"{Base}.{SubjectField}.required")
                .WithFieldName(SubjectField);

        public static readonly ValidationKeyDefinition SubjectTooLong =
            ValidationKeyDefinition.Create($"{Base}.{SubjectField}.tooLong")
                .WithIntParameter(MaxParameter)
                .WithFieldName(SubjectField);

        public static readonly ValidationKeyDefinition HtmlRequired =
            ValidationKeyDefinition.Create($"{Base}.{HtmlField}.required")
                .WithFieldName(HtmlField);

        public static readonly ValidationKeyDefinition HtmlTooLong =
            ValidationKeyDefinition.Create($"{Base}.{HtmlField}.tooLong")
                .WithIntParameter(MaxParameter)
                .WithFieldName(HtmlField);

        /// <summary>The parameter is the placeholder as written, such as <c>{{ naam }}</c>.</summary>
        public static readonly ValidationKeyDefinition SubjectPlaceholderUnknown =
            ValidationKeyDefinition.Create(PlaceholderUnknownKey)
                .WithStringParameter("placeholder")
                .WithFieldName(SubjectField);

        /// <summary>The same key as <see cref="SubjectPlaceholderUnknown"/>, for the HTML.</summary>
        public static readonly ValidationKeyDefinition HtmlPlaceholderUnknown =
            ValidationKeyDefinition.Create(PlaceholderUnknownKey)
                .WithStringParameter("placeholder")
                .WithFieldName(HtmlField);

        /// <summary>The language is not one of the site's languages.</summary>
        public static readonly ValidationKeyDefinition LanguageUnknown =
            ValidationKeyDefinition.Create($"{Base}.language.unknown")
                .WithStringParameter("code")
                .WithFieldName(LanguageField);

        /// <summary>A test e-mail of an automatic reply that has no saved subject and HTML.</summary>
        public static readonly ValidationKeyDefinition NotSaved =
            ValidationKeyDefinition.Create($"{Base}.notSaved")
                .WithStringParameter("code")
                .WithFieldName(LanguageField);
    }
}
