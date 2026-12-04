using System.Text.Json;
using System.Text.Json.Nodes;
using AwesomeAssertions;
using Brickhouse.Domain.ContentModel;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Tests.Fixtures;
using static Brickhouse.Domain.Tests.Fixtures.IssueSummary;

namespace Brickhouse.Domain.Tests.Documents;

/// <summary>Field values against the test library's <c>hero</c> (every kind) and <c>text</c> sections.</summary>
public class FieldValueValidatorTests
{
    private const string ImageId = "01938a00-0000-7000-8000-000000000001";
    private const string VideoId = "01938a00-0000-7000-8000-000000000002";
    private const string PageId = "01938a00-0000-7000-8000-000000000003";
    private const string CardId = "01938a00-0000-7000-8000-00000000000a";
    private const string OtherCardId = "01938a00-0000-7000-8000-00000000000b";

    private const string CompleteHero = $$"""
        { "title": { "nl": "Welkom" }, "cards": [ { "id": "{{CardId}}", "values": { "title": { "nl": "Kaart" } } } ] }
        """;

    private static readonly DocumentValidationContext Context = new()
    {
        DefaultLanguage = "nl",
        LanguageCodes = new HashSet<string> { "nl", "en" },
        Media = new Dictionary<Guid, MediaKind> { [Guid.Parse(ImageId)] = MediaKind.Image, [Guid.Parse(VideoId)] = MediaKind.Video },
        PageIds = new HashSet<Guid> { Guid.Parse(PageId) },
    };

    [Fact]
    public void CompleteValues_HaveNoIssues()
    {
        Validate(CompleteHero).Should().BeEmpty();
    }

    [Fact]
    public void Values_ThatAreNotAnObject_AreAnError()
    {
        Validate("[]").Summary().Should().Equal(Error(IssueCodes.ValuesNotObject, "values"));
    }

    [Fact]
    public void UnknownField_IsAnError()
    {
        Hero("""{ "subtitle": { "nl": "x" } }""").Summary().Should().Equal(Error(IssueCodes.FieldUnknown, "values.subtitle"));
    }

    [Fact]
    public void NullValue_IsNotChecked()
    {
        Hero("""{ "body": null, "dark": null, "cta": null }""").Should().BeEmpty();
    }

    [Fact]
    public void TranslatableValue_ThatIsNotALanguageMap_IsAnError()
    {
        Hero("""{ "title": "Welkom" }""").Summary().Should().Equal(
            Error(IssueCodes.ValueNotLanguageMap, "values.title"), Warning(IssueCodes.ValueRequired, "values.title.nl"));
    }

    [Theory]
    [InlineData("EN")]
    [InlineData("english")]
    [InlineData("nl_BE")]
    public void LanguageMap_WithAnInvalidCode_IsAnErrorAndItsValueIsSkipped(string code)
    {
        var issues = Hero($$"""{ "title": { "nl": "Welkom", "{{code}}": 42 } }""");

        issues.Summary().Should().Equal(Error(IssueCodes.LanguageInvalid, $"values.title.{code}"));
    }

    [Fact]
    public void LanguageMap_WithAnUnknownCode_IsAWarningAndItsValueIsStillChecked()
    {
        var issues = Hero("""{ "title": { "nl": "Welkom", "fr": "Bienvenue à tout le monde" } }""");

        issues.Summary().Should().Equal(
            Warning(IssueCodes.LanguageUnknown, "values.title.fr"), Error(IssueCodes.ValueTooLong, "values.title.fr"));
    }

    [Fact]
    public void LanguageMap_WithANullEntry_SkipsIt()
    {
        Hero("""{ "title": { "nl": "Welkom", "en": null } }""").Should().BeEmpty();
    }

    [Fact]
    public void Text_OfTheWrongKind_IsAnError()
    {
        Hero("""{ "title": { "nl": 42 } }""").Summary().Should().Equal(Error(IssueCodes.ValueWrongKind, "values.title.nl"));
    }

    [Fact]
    public void Text_AtItsMaxLength_IsAccepted()
    {
        Hero($$"""{ "title": { "nl": "{{new string('a', 20)}}" } }""").Should().BeEmpty();
    }

    [Fact]
    public void Text_OverItsMaxLength_IsAnError()
    {
        Hero($$"""{ "title": { "nl": "{{new string('a', 21)}}" } }""").Summary()
            .Should().Equal(Error(IssueCodes.ValueTooLong, "values.title.nl"));
    }

    [Theory]
    [InlineData("two\nlines")]
    [InlineData("two\rlines")]
    public void Text_WithALineBreak_IsAnError(string text)
    {
        Hero(Map("title", text)).Summary().Should().Equal(Error(IssueCodes.ValueNotSingleLine, "values.title.nl"));
    }

    [Fact]
    public void LongText_WithLineBreaks_IsAccepted()
    {
        Hero(Map("intro", "line one\nline two")).Should().BeEmpty();
    }

    [Fact]
    public void LongText_OverItsMaxLength_IsAnError()
    {
        Hero(Map("intro", new string('a', 51))).Summary().Should().Equal(Error(IssueCodes.ValueTooLong, "values.intro.nl"));
    }

    [Theory]
    [InlineData("<script>alert(1)</script>")]
    [InlineData("Line<br>break")]
    [InlineData("Line<br/>break")]
    [InlineData("<!-- hidden -->")]
    [InlineData("text</p>")]
    [InlineData("<a href=\"https://example.com\">link</a>")]
    [InlineData("<img src=x onerror=alert(1)>")]
    public void Markdown_WithRawHtml_IsAnError(string markdown)
    {
        Hero(Map("body", markdown)).Summary().Should().Equal(Error(IssueCodes.MarkdownRawHtml, "values.body.nl"));
    }

    [Theory]
    [InlineData("<https://example.com>")]
    [InlineData("<mailto:info@example.com>")]
    [InlineData("1 < 2 and 3 > 2")]
    [InlineData("**bold** and [a link](https://example.com)\n\nA new paragraph.")]
    [InlineData("I <3 markdown")]
    public void Markdown_WithoutRawHtml_IsAccepted(string markdown)
    {
        Hero(Map("body", markdown)).Should().BeEmpty();
    }

    [Fact]
    public void Markdown_OfTheWrongKind_IsOnlyAWrongKind()
    {
        Hero("""{ "body": { "nl": true } }""").Summary().Should().Equal(Error(IssueCodes.ValueWrongKind, "values.body.nl"));
    }

    [Fact]
    public void Image_FromTheLibraryWithAlt_IsAccepted()
    {
        Hero($$"""{ "image": { "nl": { "mediaId": "{{ImageId}}", "alt": "A photo" } } }""").Should().BeEmpty();
    }

    [Theory]
    [InlineData("""{ "alt": "no id" }""")]
    [InlineData("""{ "mediaId": "not-a-guid" }""")]
    [InlineData("""{ "mediaId": "00000000-0000-0000-0000-000000000000" }""")]
    [InlineData("""{ "mediaId": 12 }""")]
    [InlineData("\"photo.jpg\"")]
    public void Image_WithoutAMediaId_IsAWrongKind(string image)
    {
        Hero($$"""{ "image": { "nl": {{image}} } }""").Summary().Should().Equal(Error(IssueCodes.ValueWrongKind, "values.image.nl"));
    }

    [Fact]
    public void Image_NotInTheLibrary_IsAnError()
    {
        Hero($$"""{ "image": { "nl": { "mediaId": "{{Guid.CreateVersion7()}}" } } }""").Summary()
            .Should().Equal(Error(IssueCodes.MediaNotFound, "values.image.nl.mediaId"));
    }

    [Fact]
    public void Image_ThatIsAVideo_IsAnError()
    {
        var issues = Hero($$"""{ "image": { "nl": { "mediaId": "{{VideoId}}" } } }""");

        issues.Summary().Should().Equal(Error(IssueCodes.MediaWrongKind, "values.image.nl.mediaId"));
        issues.Single().Message.Should().Be("Choose a image here.");
    }

    [Fact]
    public void Image_WithAnAltOverTheLimit_IsAnError()
    {
        var image = $$"""{ "image": { "nl": { "mediaId": "{{ImageId}}", "alt": "{{new string('a', 501)}}" } } }""";

        Hero(image).Summary().Should().Equal(Error(IssueCodes.ValueTooLong, "values.image.nl.alt"));
    }

    [Fact]
    public void Image_WithAnAltThatIsNotText_IsAWrongKind()
    {
        Hero($$"""{ "image": { "nl": { "mediaId": "{{ImageId}}", "alt": 5 } } }""").Summary()
            .Should().Equal(Error(IssueCodes.ValueWrongKind, "values.image.nl.alt"));
    }

    [Fact]
    public void Video_IsOneValueForEveryLanguage()
    {
        Hero($$"""{ "video": { "mediaId": "{{VideoId}}" } }""").Should().BeEmpty();
    }

    [Fact]
    public void Video_AsALanguageMap_IsAWrongKind()
    {
        Hero($$"""{ "video": { "nl": { "mediaId": "{{VideoId}}" } } }""").Summary()
            .Should().Equal(Error(IssueCodes.ValueWrongKind, "values.video"));
    }

    [Fact]
    public void Video_ThatIsAnImage_IsAnError()
    {
        Hero($$"""{ "video": { "mediaId": "{{ImageId}}" } }""").Summary()
            .Should().Equal(Error(IssueCodes.MediaWrongKind, "values.video.mediaId"));
    }

    [Theory]
    [InlineData("https://example.com/page")]
    [InlineData("http://example.com")]
    [InlineData("HTTPS://EXAMPLE.COM")]
    [InlineData("mailto:info@example.com")]
    [InlineData("tel:+3212345678")]
    public void Link_ToAnAllowedUrl_IsAccepted(string url)
    {
        Hero(Link($$"""{ "label": "Go", "target": { "kind": "url", "url": "{{url}}" } }""")).Should().BeEmpty();
    }

    [Theory]
    [InlineData("\"javascript:alert(1)\"")]
    [InlineData("\"ftp://example.com/file\"")]
    [InlineData("\"data:text/html,hi\"")]
    [InlineData("\"/contact\"")]
    [InlineData("\"example.com\"")]
    [InlineData("\"\"")]
    [InlineData("42")]
    public void Link_ToAnyOtherUrl_IsAnError(string url)
    {
        Hero(Link($$"""{ "label": "Go", "target": { "kind": "url", "url": {{url}} } }""")).Summary()
            .Should().Equal(Error(IssueCodes.LinkInvalidUrl, "values.cta.nl.target.url"));
    }

    [Fact]
    public void Link_WithoutAUrl_IsAnError()
    {
        Hero(Link("""{ "target": { "kind": "url" } }""")).Summary()
            .Should().Equal(Error(IssueCodes.LinkInvalidUrl, "values.cta.nl.target.url"));
    }

    [Fact]
    public void Link_ToAnExistingPage_IsAccepted()
    {
        Hero(Link($$"""{ "label": "Over", "target": { "kind": "page", "pageId": "{{PageId}}" } }""")).Should().BeEmpty();
    }

    [Theory]
    [InlineData(ValidationMode.Draft, IssueSeverity.Warning)]
    [InlineData(ValidationMode.Publish, IssueSeverity.Error)]
    public void Link_ToAPageThatNoLongerExists_IsIncomplete(ValidationMode mode, IssueSeverity severity)
    {
        var link = Link($$"""{ "target": { "kind": "page", "pageId": "{{Guid.CreateVersion7()}}" } }""");

        Hero(link, mode).Summary().Should().Equal((severity, IssueCodes.LinkPageNotFound, "values.cta.nl.target.pageId"));
    }

    [Fact]
    public void Link_ToAPageWithoutAPageId_IsAWrongKind()
    {
        Hero(Link("""{ "target": { "kind": "page" } }""")).Summary()
            .Should().Equal(Error(IssueCodes.ValueWrongKind, "values.cta.nl.target.pageId"));
    }

    [Theory]
    [InlineData(ValidationMode.Draft, IssueSeverity.Warning)]
    [InlineData(ValidationMode.Publish, IssueSeverity.Error)]
    public void Link_WithoutATarget_IsIncomplete(ValidationMode mode, IssueSeverity severity)
    {
        Hero(Link("""{ "label": "Go", "target": null }"""), mode).Summary()
            .Should().Equal((severity, IssueCodes.LinkTargetMissing, "values.cta.nl.target"));
    }

    [Theory]
    [InlineData("""{ "kind": "email", "url": "a@b.be" }""")]
    [InlineData("""{ "url": "https://example.com" }""")]
    [InlineData("\"https://example.com\"")]
    public void Link_WithAnUnknownTargetKind_IsAWrongKind(string target)
    {
        Hero(Link($$"""{ "target": {{target}} }""")).Summary().Should().Equal(Error(IssueCodes.ValueWrongKind, "values.cta.nl.target"));
    }

    [Fact]
    public void Link_ThatIsNotAnObject_IsAWrongKind()
    {
        Hero(Link("\"https://example.com\"")).Summary().Should().Equal(Error(IssueCodes.ValueWrongKind, "values.cta.nl"));
    }

    [Fact]
    public void Link_WithALabelOverTheLimit_IsAnError()
    {
        var link = Link($$"""{ "label": "{{new string('a', 501)}}", "target": { "kind": "url", "url": "https://example.com" } }""");

        Hero(link).Summary().Should().Equal(Error(IssueCodes.ValueTooLong, "values.cta.nl.label"));
    }

    [Fact]
    public void Link_WithALabelThatIsNotText_IsAWrongKind()
    {
        Hero(Link("""{ "label": [], "target": { "kind": "url", "url": "https://example.com" } }""")).Summary()
            .Should().Equal(Error(IssueCodes.ValueWrongKind, "values.cta.nl.label"));
    }

    [Theory]
    [InlineData("arrow-right")]
    [InlineData("layout-grid")]
    [InlineData("x")]
    public void Icon_WithoutOptions_AcceptsAnyIconName(string icon)
    {
        Hero($$"""{ "icon": "{{icon}}" }""").Should().BeEmpty();
    }

    [Theory]
    [InlineData("Arrow")]
    [InlineData("arrow--right")]
    [InlineData("-arrow")]
    [InlineData("arrow right")]
    public void Icon_WithoutOptions_RefusesWhatIsNoIconName(string icon)
    {
        Hero($$"""{ "icon": "{{icon}}" }""").Summary().Should().Equal(Error(IssueCodes.ValueNotAnOption, "values.icon"));
    }

    [Fact]
    public void Icon_ThatIsNotText_IsAWrongKind()
    {
        Hero("""{ "icon": 3 }""").Summary().Should().Equal(Error(IssueCodes.ValueWrongKind, "values.icon"));
    }

    [Theory]
    [InlineData("wide")]
    [InlineData("narrow")]
    public void Select_WithAnOption_IsAccepted(string layout)
    {
        Hero($$"""{ "layout": "{{layout}}" }""").Should().BeEmpty();
    }

    [Theory]
    [InlineData("Wide")]
    [InlineData("Narrow")]
    [InlineData("full")]
    public void Select_WithAnythingElse_IsAnError(string layout)
    {
        Hero($$"""{ "layout": "{{layout}}" }""").Summary().Should().Equal(Error(IssueCodes.ValueNotAnOption, "values.layout"));
    }

    [Theory]
    [InlineData("true")]
    [InlineData("false")]
    public void Boolean_IsAccepted(string value)
    {
        Hero($$"""{ "dark": {{value}} }""").Should().BeEmpty();
    }

    [Theory]
    [InlineData("\"true\"")]
    [InlineData("1")]
    public void Boolean_OfAnyOtherKind_IsAWrongKind(string value)
    {
        Hero($$"""{ "dark": {{value}} }""").Summary().Should().Equal(Error(IssueCodes.ValueWrongKind, "values.dark"));
    }

    [Theory]
    [InlineData("#1a2b3c")]
    [InlineData("#AABBCC")]
    [InlineData("#000000")]
    public void Color_AsSixHexDigits_IsAccepted(string color)
    {
        Hero($$"""{ "accent": "{{color}}" }""").Should().BeEmpty();
    }

    [Theory]
    [InlineData("\"#abc\"")]
    [InlineData("\"#1a2b3c4d\"")]
    [InlineData("\"1a2b3c\"")]
    [InlineData("\"red\"")]
    [InlineData("\"#gg0000\"")]
    [InlineData("\" #1a2b3c\"")]
    [InlineData("1193046")]
    public void Color_InAnyOtherFormat_IsAWrongKind(string color)
    {
        Hero($$"""{ "accent": {{color}} }""").Summary().Should().Equal(Error(IssueCodes.ValueWrongKind, "values.accent"));
    }

    [Fact]
    public void Color_AsALanguageMap_IsAWrongKind()
    {
        Hero("""{ "accent": { "nl": "#1a2b3c" } }""").Summary().Should().Equal(Error(IssueCodes.ValueWrongKind, "values.accent"));
    }

    [Theory]
    [InlineData("1")]
    [InlineData("4")]
    [InlineData("3.0")]
    public void Number_InRangeAndOnStep_IsAccepted(string value)
    {
        Hero($$"""{ "columns": {{value}} }""").Should().BeEmpty();
    }

    [Theory]
    [InlineData("0")]
    [InlineData("5")]
    [InlineData("-1")]
    public void Number_OutOfRange_IsAnError(string value)
    {
        Hero($$"""{ "columns": {{value}} }""").Summary().Should().Equal(Error(IssueCodes.NumberOutOfRange, "values.columns"));
    }

    [Theory]
    [InlineData(ValidationMode.Draft)]
    [InlineData(ValidationMode.Publish)]
    public void Number_OffItsStep_IsOnlyAWarning(ValidationMode mode)
    {
        Hero("""{ "columns": 2.5 }""", mode).Summary().Should().Equal(Warning(IssueCodes.NumberOffStep, "values.columns"));
    }

    [Theory]
    [InlineData("0.3")]
    [InlineData("0.7")]
    [InlineData("1")]
    public void Number_OnADecimalStep_IsAcceptedDespiteRounding(string value)
    {
        Hero($$"""{ "opacity": {{value}} }""").Should().BeEmpty();
    }

    [Fact]
    public void Number_BetweenDecimalSteps_IsAWarning()
    {
        Hero("""{ "opacity": 0.35 }""").Summary().Should().Equal(Warning(IssueCodes.NumberOffStep, "values.opacity"));
    }

    [Theory]
    [InlineData("\"3\"")]
    [InlineData("{ \"nl\": 3 }")]
    public void Number_OfAnyOtherKind_IsAWrongKind(string value)
    {
        Hero($$"""{ "columns": {{value}} }""").Summary().Should().Equal(Error(IssueCodes.ValueWrongKind, "values.columns"));
    }

    [Fact]
    public void Number_BeyondTheDoubleRange_IsAnIssueNotAnException()
    {
        var validate = () => Hero("""{ "columns": 1e400 }""");

        validate.Should().NotThrow().Which.Summary().Should().Equal(Error(IssueCodes.NumberOutOfRange, "values.columns"));
    }

    [Fact]
    public void Number_BeyondTheDecimalRange_SkipsTheStepCheck()
    {
        var unbounded = new FieldDefinition { Name = "distance", Kind = FieldKind.Number, Label = "Distance", Step = 0.5 };
        var issues = new IssueCollector(ValidationMode.Draft);

        new FieldValueValidator(Context, issues).ValidateValues(DomainFixtures.Json("""{ "distance": 1e30 }"""), [unbounded], "values");

        issues.Issues.Should().BeEmpty();
    }

    [Fact]
    public void List_ThatIsNotAnArray_IsAWrongKind()
    {
        Hero("""{ "cards": { "title": "x" } }""").Summary().Should().Equal(Error(IssueCodes.ValueWrongKind, "values.cards"));
    }

    [Fact]
    public void List_OverMaxItems_IsAnError()
    {
        var cards = string.Join(", ", Enumerable.Range(0, 4).Select(_ => Card(Guid.CreateVersion7().ToString())));

        Hero($$"""{ "cards": [ {{cards}} ] }""").Summary().Should().Equal(Error(IssueCodes.ListTooMany, "values.cards"));
    }

    [Theory]
    [InlineData(ValidationMode.Draft, IssueSeverity.Warning)]
    [InlineData(ValidationMode.Publish, IssueSeverity.Error)]
    public void List_UnderMinItems_IsIncomplete(ValidationMode mode, IssueSeverity severity)
    {
        Hero("""{ "cards": [] }""", mode).Summary().Should().Equal(
            (severity, IssueCodes.ListTooFew, "values.cards"), (severity, IssueCodes.ValueRequired, "values.cards"));
    }

    [Theory]
    [InlineData("""{ "values": {} }""")]
    [InlineData("""{ "id": "card-1", "values": {} }""")]
    [InlineData("\"card\"")]
    public void ListItem_WithoutAnId_IsAnError(string item)
    {
        Hero($$"""{ "cards": [ {{item}} ] }""").Summary().Should().Equal(Error(IssueCodes.ListInvalidItem, "values.cards[0]"));
    }

    [Fact]
    public void ListItems_SharingAnId_AreAnError()
    {
        Hero($$"""{ "cards": [ {{Card(CardId)}}, {{Card(CardId)}} ] }""").Summary()
            .Should().Equal(Error(IssueCodes.ListDuplicateItemId, "values.cards[1].id"));
    }

    [Fact]
    public void ListItem_WithoutValues_MissesItsRequiredFields()
    {
        Hero($$"""{ "cards": [ { "id": "{{CardId}}" } ] }""").Summary()
            .Should().Equal(Warning(IssueCodes.ValueRequired, "values.cards[0].values.title.nl"));
    }

    [Fact]
    public void ListItem_Values_AreCheckedLikeSectionValues()
    {
        var item = $$"""
            { "id": "{{OtherCardId}}", "values": { "title": { "nl": "Kaart" }, "icon": "moon", "clip": { "mediaId": "{{ImageId}}" }, "extra": 1 } }
            """;

        Hero($$"""{ "cards": [ {{Card(CardId)}}, {{item}} ] }""").Summary().Should().Equal(
            Error(IssueCodes.ValueNotAnOption, "values.cards[1].values.icon"),
            Error(IssueCodes.MediaWrongKind, "values.cards[1].values.clip.mediaId"),
            Error(IssueCodes.FieldUnknown, "values.cards[1].values.extra"));
    }

    [Fact]
    public void ListItem_WithValuesThatAreNotAnObject_IsAnError()
    {
        Hero($$"""{ "cards": [ { "id": "{{CardId}}", "values": 5 } ] }""").Summary()
            .Should().Equal(Error(IssueCodes.ValuesNotObject, "values.cards[0].values"));
    }

    [Theory]
    [InlineData(ValidationMode.Draft, IssueSeverity.Warning)]
    [InlineData(ValidationMode.Publish, IssueSeverity.Error)]
    public void RequiredValues_Missing_AreIncompleteInTheDefaultLanguage(ValidationMode mode, IssueSeverity severity)
    {
        Validate("{}", mode).Summary().Should().Equal(
            (severity, IssueCodes.ValueRequired, "values.title.nl"), (severity, IssueCodes.ValueRequired, "values.cards"));
    }

    [Theory]
    [InlineData("""{ "en": "Welcome" }""")]
    [InlineData("""{ "nl": "   ", "en": "Welcome" }""")]
    [InlineData("""{ "nl": null }""")]
    [InlineData("null")]
    public void RequiredTranslatableValue_WithoutTheDefaultLanguage_IsMissing(string title)
    {
        Hero($$"""{ "title": {{title}} }""").Summary().Should().Equal(Warning(IssueCodes.ValueRequired, "values.title.nl"));
    }

    [Fact]
    public void RequiredValue_WithADefault_IsNeverMissing()
    {
        Validate(CompleteHero).Summary().Should().NotContain(issue => issue.Path == "values.layout");
    }

    [Fact]
    public void RequiredValueThatIsNotTranslatable_Missing_IsMissingWithoutALanguage()
    {
        Validate("""{ "body": { "nl": "Tekst" } }""", sectionType: "text").Summary()
            .Should().Equal(Warning(IssueCodes.ValueRequired, "values.note"));
    }

    [Fact]
    public void ValueThatIsNotTranslatable_AsAString_IsAccepted()
    {
        Validate(DomainFixtures.TextValues, sectionType: "text").Should().BeEmpty();
    }

    private static IReadOnlyList<Issue> Hero(string values, ValidationMode mode = ValidationMode.Draft)
    {
        var merged = JsonNode.Parse(CompleteHero)!.AsObject();
        foreach (var (name, value) in JsonNode.Parse(values)!.AsObject())
        {
            merged[name] = value?.DeepClone();
        }

        return Validate(merged.ToJsonString(), mode);
    }

    private static IReadOnlyList<Issue> Validate(string values, ValidationMode mode = ValidationMode.Draft, string sectionType = "hero")
    {
        var issues = new IssueCollector(mode);
        new FieldValueValidator(Context, issues).ValidateValues(DomainFixtures.Json(values), TestContentModel.FieldsOf(sectionType), "values");
        return issues.Issues;
    }

    private static string Map(string field, string text) => $$"""{ "{{field}}": { "nl": {{JsonSerializer.Serialize(text)}} } }""";

    private static string Link(string link) => $$"""{ "cta": { "nl": {{link}} } }""";

    private static string Card(string id) => $$"""{ "id": "{{id}}", "values": { "title": { "nl": "Kaart" } } }""";
}
