namespace Brickhouse.Domain.Documents;

/// <summary>Every <see cref="Issue.Code"/> the validation produces. Stable: the admin translates them.</summary>
public static class IssueCodes
{
    public const string SectionMissingId = "section.missingId";
    public const string SectionDuplicateId = "section.duplicateId";
    public const string SectionUnknownType = "section.unknownType";
    public const string ValuesNotObject = "section.valuesNotObject";
    public const string FieldUnknown = "field.unknown";
    public const string ValueWrongKind = "value.wrongKind";
    public const string ValueNotLanguageMap = "value.notLanguageMap";
    public const string ValueTooLong = "value.tooLong";
    public const string ValueNotSingleLine = "value.notSingleLine";
    public const string ValueNotAnOption = "value.notAnOption";
    public const string NumberOutOfRange = "number.outOfRange";
    public const string NumberOffStep = "number.offStep";
    public const string ValueRequired = "value.required";
    public const string MarkdownRawHtml = "markdown.rawHtml";
    public const string LanguageInvalid = "language.invalid";
    public const string LanguageUnknown = "language.unknown";
    public const string MediaNotFound = "media.notFound";
    public const string MediaWrongKind = "media.wrongKind";
    public const string LinkTargetMissing = "link.targetMissing";
    public const string LinkInvalidUrl = "link.invalidUrl";
    public const string LinkPageNotFound = "link.pageNotFound";
    public const string ListInvalidItem = "list.invalidItem";
    public const string ListDuplicateItemId = "list.duplicateItemId";
    public const string ListTooMany = "list.tooMany";
    public const string ListTooFew = "list.tooFew";
    public const string SlugRequired = "slug.required";
    public const string SlugInvalid = "slug.invalid";
    public const string SlugReservedLanguageCode = "slug.reservedLanguageCode";
    public const string SlugDuplicate = "slug.duplicate";
    public const string SlugHomeMustBeEmpty = "slug.homeMustBeEmpty";
    public const string HomeMustBePublished = "home.mustBePublishedInDefaultLanguage";
    public const string PostDateRequired = "post.dateRequired";
    public const string PostOnlyOnPosts = "post.onlyOnPosts";

    /// <summary>Every code, for documentation and tests.</summary>
    public static readonly IReadOnlyList<string> All =
    [
        SectionMissingId, SectionDuplicateId, SectionUnknownType, ValuesNotObject, FieldUnknown, ValueWrongKind,
        ValueNotLanguageMap, ValueTooLong, ValueNotSingleLine, ValueNotAnOption, NumberOutOfRange, NumberOffStep, ValueRequired, MarkdownRawHtml,
        LanguageInvalid, LanguageUnknown, MediaNotFound, MediaWrongKind, LinkTargetMissing, LinkInvalidUrl,
        LinkPageNotFound, ListInvalidItem, ListDuplicateItemId, ListTooMany, ListTooFew, SlugRequired, SlugInvalid,
        SlugReservedLanguageCode, SlugDuplicate, SlugHomeMustBeEmpty, HomeMustBePublished, PostDateRequired, PostOnlyOnPosts,
    ];
}
