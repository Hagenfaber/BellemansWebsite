using AwesomeAssertions;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Tests.Fixtures;
using static Brickhouse.Domain.Tests.Fixtures.IssueSummary;

namespace Brickhouse.Domain.Tests.Documents;

/// <summary>A page's per-language routing and SEO, through <see cref="DocumentValidator.ValidatePage"/>.</summary>
public class PageLocalizationValidatorTests
{
    private static readonly Guid ImageId = Guid.CreateVersion7();
    private static readonly Guid VideoId = Guid.CreateVersion7();
    private static readonly Guid ThisPage = Guid.CreateVersion7();
    private static readonly Guid OtherPage = Guid.CreateVersion7();
    private static readonly Guid BlogPage = Guid.CreateVersion7();

    [Fact]
    public void Page_WithValidSlugsInEveryLanguage_HasNoIssues()
    {
        Validate(DomainFixtures.Document(("nl", "over-ons"), ("en", "about-us"))).Should().BeEmpty();
    }

    [Theory]
    [InlineData("a")]
    [InlineData("2024")]
    [InlineData("over-ons-2")]
    public void Slug_OfLowercaseWordsAndSingleHyphens_IsValid(string slug)
    {
        Validate(DomainFixtures.Document(("nl", slug))).Should().BeEmpty();
    }

    [Fact]
    public void Slug_AtTheMaximumLength_IsValid()
    {
        Validate(DomainFixtures.Document(("nl", new string('a', Slugs.MaxLength)))).Should().BeEmpty();
    }

    [Theory]
    [InlineData("Over")]
    [InlineData("over ons")]
    [InlineData("over--ons")]
    [InlineData("-over")]
    [InlineData("over-")]
    [InlineData("over/ons")]
    [InlineData("café")]
    [InlineData("over_ons")]
    public void Slug_WithAnythingElse_IsAnError(string slug)
    {
        Validate(DomainFixtures.Document(("nl", slug))).Summary().Should().Equal(Error(IssueCodes.SlugInvalid, "localized.nl.slug"));
    }

    [Fact]
    public void Slug_OverTheMaximumLength_IsAnError()
    {
        Validate(DomainFixtures.Document(("nl", new string('a', Slugs.MaxLength + 1)))).Summary()
            .Should().Equal(Error(IssueCodes.SlugInvalid, "localized.nl.slug"));
    }

    [Theory]
    [InlineData(ValidationMode.Draft, IssueSeverity.Warning)]
    [InlineData(ValidationMode.Publish, IssueSeverity.Error)]
    public void Slug_ThatIsEmpty_IsIncomplete(ValidationMode mode, IssueSeverity severity)
    {
        Validate(DomainFixtures.Document(("en", "")), mode: mode).Summary()
            .Should().Equal((severity, IssueCodes.SlugRequired, "localized.en.slug"));
    }

    [Theory]
    [InlineData("nl")]
    [InlineData("en")]
    public void Slug_ThatIsALanguageCode_IsAnError(string slug)
    {
        Validate(DomainFixtures.Document(("nl", slug))).Summary()
            .Should().Equal(Error(IssueCodes.SlugReservedLanguageCode, "localized.nl.slug"));
    }

    [Fact]
    public void Slug_ThatLooksLikeACodeTheSiteDoesNotHave_IsValid()
    {
        Validate(DomainFixtures.Document(("nl", "fr"))).Should().BeEmpty();
    }

    [Fact]
    public void HomePage_WithEmptySlugs_HasNoIssues()
    {
        Validate(DomainFixtures.Document(("nl", ""), ("en", "")), isHome: true).Should().BeEmpty();
    }

    [Fact]
    public void HomePage_WithASlug_IsAnError()
    {
        Validate(DomainFixtures.Document(("nl", ""), ("en", "home")), isHome: true).Summary()
            .Should().Equal(Error(IssueCodes.SlugHomeMustBeEmpty, "localized.en.slug"));
    }

    [Theory]
    [InlineData(ValidationMode.Draft)]
    [InlineData(ValidationMode.Publish)]
    public void HomePage_NotPublishedInTheDefaultLanguage_IsAnError(ValidationMode mode)
    {
        var document = new PageDocument
        {
            Localized = new Dictionary<string, PageLocalization>
            {
                ["nl"] = DomainFixtures.Localization("", published: false),
                ["en"] = DomainFixtures.Localization(""),
            },
        };

        Validate(document, isHome: true, mode: mode).Summary()
            .Should().Equal(Error(IssueCodes.HomeMustBePublished, "localized.nl.published"));
    }

    [Fact]
    public void HomePage_WithoutTheDefaultLanguage_IsAnError()
    {
        Validate(DomainFixtures.Document(("en", "")), isHome: true).Summary()
            .Should().Equal(Error(IssueCodes.HomeMustBePublished, "localized.nl.published"));
    }

    [Fact]
    public void OtherPage_NotPublishedInTheDefaultLanguage_IsFine()
    {
        Validate(DomainFixtures.Document(("en", "about"))).Should().BeEmpty();
    }

    [Theory]
    [InlineData(ValidationMode.Draft, false)]
    [InlineData(ValidationMode.Publish, false)]
    [InlineData(ValidationMode.Draft, true)]
    public void DuplicateSlug_InADraftOrBeforePublication_IsAWarning(ValidationMode mode, bool otherIsLive)
    {
        var issues = Validate(DomainFixtures.Document(("nl", "over")), mode: mode, slugs: new PageSlug(OtherPage, "nl", "over", otherIsLive));

        issues.Summary().Should().Equal(Warning(IssueCodes.SlugDuplicate, "localized.nl.slug"));
    }

    [Fact]
    public void DuplicateSlug_ThatClashesWithALiveRouteAtPublication_IsAnError()
    {
        var issues = Validate(
            DomainFixtures.Document(("nl", "over")), mode: ValidationMode.Publish, slugs: new PageSlug(OtherPage, "nl", "over", true));

        issues.Summary().Should().Equal(Error(IssueCodes.SlugDuplicate, "localized.nl.slug"));
    }

    [Fact]
    public void DuplicateSlug_InALanguageThePageIsNotPublishedIn_IsOnlyAWarningAtPublication()
    {
        var document = new PageDocument
        {
            Localized = new Dictionary<string, PageLocalization> { ["nl"] = DomainFixtures.Localization("over", published: false) },
        };

        var issues = Validate(document, mode: ValidationMode.Publish, slugs: new PageSlug(OtherPage, "nl", "over", true));

        issues.Summary().Should().Equal(Warning(IssueCodes.SlugDuplicate, "localized.nl.slug"));
    }

    [Fact]
    public void SameSlug_InAnotherLanguageOrOfThePageItself_IsNoDuplicate()
    {
        var issues = Validate(
            DomainFixtures.Document(("nl", "over")),
            mode: ValidationMode.Publish,
            slugs: [new PageSlug(OtherPage, "en", "over", true), new PageSlug(ThisPage, "nl", "over", true)]);

        issues.Should().BeEmpty();
    }

    [Theory]
    [InlineData(PageLimits.NavigationLabelMaxLength, 0, 0, 0, null)]
    [InlineData(0, PageLimits.MetaTitleMaxLength, PageLimits.MetaDescriptionMaxLength, PageLimits.FocusKeyphraseMaxLength, null)]
    [InlineData(PageLimits.NavigationLabelMaxLength + 1, 0, 0, 0, "localized.nl.navigationLabel")]
    [InlineData(0, PageLimits.MetaTitleMaxLength + 1, 0, 0, "localized.nl.metaTitle")]
    [InlineData(0, 0, PageLimits.MetaDescriptionMaxLength + 1, 0, "localized.nl.metaDescription")]
    [InlineData(0, 0, 0, PageLimits.FocusKeyphraseMaxLength + 1, "localized.nl.focusKeyphrase")]
    public void SeoTexts_AreLimitedInLength(int labelLength, int titleLength, int descriptionLength, int keyphraseLength, string? tooLong)
    {
        var localization = DomainFixtures.Localization("over") with
        {
            NavigationLabel = new string('a', labelLength),
            MetaTitle = new string('a', titleLength),
            MetaDescription = new string('a', descriptionLength),
            FocusKeyphrase = new string('a', keyphraseLength),
        };

        var issues = Validate(Single(localization));

        issues.Summary().Should().Equal(tooLong is null ? [] : [Error(IssueCodes.ValueTooLong, tooLong)]);
    }

    [Fact]
    public void OgImage_FromTheLibrary_IsAccepted()
    {
        Validate(Single(DomainFixtures.Localization("over") with { OgImage = new ImageReference(ImageId, "Alt") })).Should().BeEmpty();
    }

    [Fact]
    public void OgImage_NotInTheLibrary_IsAnError()
    {
        var issues = Validate(Single(DomainFixtures.Localization("over") with { OgImage = new ImageReference(Guid.CreateVersion7(), null) }));

        issues.Summary().Should().Equal(Error(IssueCodes.MediaNotFound, "localized.nl.ogImage.mediaId"));
    }

    [Fact]
    public void OgImage_ThatIsAVideo_IsAnError()
    {
        var issues = Validate(Single(DomainFixtures.Localization("over") with { OgImage = new ImageReference(VideoId, null) }));

        issues.Summary().Should().Equal(Error(IssueCodes.MediaWrongKind, "localized.nl.ogImage.mediaId"));
    }

    [Fact]
    public void OgImage_WithAnAltOverTheLimit_IsAnError()
    {
        var issues = Validate(Single(DomainFixtures.Localization("over") with { OgImage = new ImageReference(ImageId, new string('a', 501)) }));

        issues.Summary().Should().Equal(Error(IssueCodes.ValueTooLong, "localized.nl.ogImage.alt"));
    }

    [Fact]
    public void Localization_UnderAnInvalidCode_IsAnErrorAndNotCheckedFurther()
    {
        Validate(DomainFixtures.Document(("nl", "over"), ("EN", "Not A Slug"))).Summary()
            .Should().Equal(Error(IssueCodes.LanguageInvalid, "localized.EN"));
    }

    [Fact]
    public void Localization_UnderAnUnknownCode_IsAWarningAndStillChecked()
    {
        Validate(DomainFixtures.Document(("nl", "over"), ("fr", "Pas Valide"))).Summary().Should().Equal(
            Warning(IssueCodes.LanguageUnknown, "localized.fr"), Error(IssueCodes.SlugInvalid, "localized.fr.slug"));
    }

    [Fact]
    public void Excerpt_OverTheLimit_IsAnError()
    {
        Validate(Single(DomainFixtures.Localization("over") with { Excerpt = new string('a', PageLimits.ExcerptMaxLength + 1) })).Summary()
            .Should().Equal(Error(IssueCodes.ValueTooLong, "localized.nl.excerpt"));
    }

    [Fact]
    public void PostMetadata_OnAPage_IsAnError()
    {
        var document = DomainFixtures.Document(("nl", "over")) with { Post = new PostMetadata(new DateOnly(2025, 1, 15), null) };

        Validate(document).Summary().Should().Equal(Error(IssueCodes.PostOnlyOnPosts, "post"));
    }

    [Fact]
    public void Post_WithADateAndACoverImage_HasNoIssues()
    {
        var document = DomainFixtures.Document(("nl", "artikel")) with
        {
            Post = new PostMetadata(new DateOnly(2025, 1, 15), new ImageReference(ImageId, null)),
        };

        ValidatePost(document).Should().BeEmpty();
    }

    [Fact]
    public void Post_WithoutADateOrWithAVideoAsCover_IsFlagged()
    {
        var document = DomainFixtures.Document(("nl", "artikel")) with { Post = new PostMetadata(null, new ImageReference(VideoId, null)) };

        ValidatePost(document).Summary().Should().Equal(
            Warning(IssueCodes.PostDateRequired, "post.date"), Error(IssueCodes.MediaWrongKind, "post.coverImage.mediaId"));
    }

    [Fact]
    public void Post_WithoutPostMetadata_MissesItsDate()
    {
        ValidatePost(DomainFixtures.Document(("nl", "artikel"))).Summary().Should().Equal(Warning(IssueCodes.PostDateRequired, "post.date"));
    }

    [Fact]
    public void Post_WithALanguageCodeAsSlug_IsValid()
    {
        ValidatePost(DomainFixtures.Document(("nl", "en")) with { Post = new PostMetadata(new DateOnly(2025, 1, 15), null) })
            .Should().BeEmpty();
    }

    [Fact]
    public void Post_WithTheSlugOfAPageOrOfAPostOfAnotherBlog_IsValid()
    {
        var document = DomainFixtures.Document(("nl", "artikel")) with { Post = new PostMetadata(new DateOnly(2025, 1, 15), null) };

        ValidatePost(
            document,
            new PageSlug(OtherPage, "nl", "artikel", IsPublishedRoute: true),
            new PageSlug(OtherPage, "nl", "artikel", IsPublishedRoute: true, ParentId: Guid.CreateVersion7()))
            .Should().BeEmpty();
    }

    [Fact]
    public void Post_WithTheSlugOfAPostOfTheSameBlog_IsWarned()
    {
        var document = DomainFixtures.Document(("nl", "artikel")) with { Post = new PostMetadata(new DateOnly(2025, 1, 15), null) };

        ValidatePost(document, new PageSlug(OtherPage, "nl", "artikel", IsPublishedRoute: true, ParentId: BlogPage)).Summary()
            .Should().Equal(Warning(IssueCodes.SlugDuplicate, "localized.nl.slug"));
    }

    private static PageDocument Single(PageLocalization localization) =>
        new() { Localized = new Dictionary<string, PageLocalization> { ["nl"] = localization } };

    private static IReadOnlyList<Issue> ValidatePost(PageDocument document, params PageSlug[] slugs) =>
        Validate(document, new PageIdentity(ThisPage, IsHome: false, BlogPage), ValidationMode.Draft, slugs);

    private static IReadOnlyList<Issue> Validate(
        PageDocument document, bool isHome = false, ValidationMode mode = ValidationMode.Draft, params PageSlug[] slugs) =>
        Validate(document, new PageIdentity(ThisPage, isHome), mode, slugs);

    private static IReadOnlyList<Issue> Validate(PageDocument document, PageIdentity page, ValidationMode mode, PageSlug[] slugs)
    {
        var context = new DocumentValidationContext
        {
            DefaultLanguage = "nl",
            LanguageCodes = new HashSet<string> { "nl", "en" },
            Media = new Dictionary<Guid, MediaKind> { [ImageId] = MediaKind.Image, [VideoId] = MediaKind.Video },
            PageIds = new HashSet<Guid> { ThisPage, OtherPage },
            Slugs = slugs,
        };

        return new DocumentValidator(TestContentModel.Provider).ValidatePage(document, page, context, mode);
    }
}
