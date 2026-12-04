using AwesomeAssertions;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Tests.Fixtures;
using static Brickhouse.Domain.Tests.Fixtures.IssueSummary;

namespace Brickhouse.Domain.Tests.Documents;

public class DocumentValidatorTests
{
    private static readonly Guid LogoId = Guid.CreateVersion7();
    private static readonly DocumentValidator Validator = new(TestContentModel.Provider);

    private static readonly DocumentValidationContext Context = new()
    {
        DefaultLanguage = "nl",
        LanguageCodes = new HashSet<string> { "nl", "en" },
        Media = new Dictionary<Guid, MediaKind> { [LogoId] = MediaKind.Image },
        PageIds = new HashSet<Guid>(),
    };

    [Fact]
    public void ValidatePage_WithCompleteSections_HasNoIssues()
    {
        var document = Page(DomainFixtures.Section("text", DomainFixtures.TextValues), DomainFixtures.Section("text", DomainFixtures.TextValues));

        ValidatePage(document).Should().BeEmpty();
    }

    [Fact]
    public void ValidatePage_SectionWithoutAnId_IsAnError()
    {
        var section = DomainFixtures.Section("text", DomainFixtures.TextValues) with { Id = Guid.Empty };

        ValidatePage(Page(section)).Summary().Should().Equal(Error(IssueCodes.SectionMissingId, "sections[0].id"));
    }

    [Fact]
    public void ValidatePage_SectionsSharingAnId_AreAnError()
    {
        var section = DomainFixtures.Section("text", DomainFixtures.TextValues);

        ValidatePage(Page(section, section)).Summary().Should().Equal(Error(IssueCodes.SectionDuplicateId, "sections[1].id"));
    }

    [Fact]
    public void ValidatePage_SectionOfAnUnknownType_IsAnErrorAndItsValuesAreNotChecked()
    {
        var section = DomainFixtures.Section("carousel", """{ "anything": 1 }""");

        ValidatePage(Page(section)).Summary().Should().Equal(Error(IssueCodes.SectionUnknownType, "sections[0].type"));
    }

    [Fact]
    public void ValidatePage_SectionValues_AreCheckedWithTheirPath()
    {
        var hidden = DomainFixtures.Section("text", """{ "body": { "nl": "<b>x</b>" }, "note": "n" }""", hidden: true);

        ValidatePage(Page(DomainFixtures.Section("text", DomainFixtures.TextValues), hidden)).Summary()
            .Should().Equal(Error(IssueCodes.MarkdownRawHtml, "sections[1].values.body.nl"));
    }

    [Fact]
    public void ValidatePage_SectionValuesThatAreNotAnObject_AreAnError()
    {
        var section = DomainFixtures.Section("text", "[]");

        ValidatePage(Page(section)).Summary().Should().Equal(Error(IssueCodes.ValuesNotObject, "sections[0].values"));
    }

    [Theory]
    [InlineData(ValidationMode.Draft, IssueSeverity.Warning)]
    [InlineData(ValidationMode.Publish, IssueSeverity.Error)]
    public void ValidatePage_IncompleteSection_IsGradedByTheMode(ValidationMode mode, IssueSeverity severity)
    {
        var issues = ValidatePage(Page(DomainFixtures.Section("text", """{ "note": "n" }""")), mode);

        issues.Summary().Should().Equal((severity, IssueCodes.ValueRequired, "sections[0].values.body.nl"));
    }

    [Fact]
    public void ValidateGlobals_Complete_HasNoIssues()
    {
        var values = $$"""
            { "siteName": { "nl": "Example" }, "logo": { "nl": { "mediaId": "{{LogoId}}" } }, "primary": "#123456", "radius": -4,
              "socials": [ { "id": "{{Guid.CreateVersion7()}}", "values": { "link": { "nl": { "target": { "kind": "url", "url": "https://example.com" } } } } } ] }
            """;

        ValidateGlobals(values).Should().BeEmpty();
    }

    [Theory]
    [InlineData(ValidationMode.Draft, IssueSeverity.Warning)]
    [InlineData(ValidationMode.Publish, IssueSeverity.Error)]
    public void ValidateGlobals_WithoutARequiredValue_IsGradedByTheMode(ValidationMode mode, IssueSeverity severity)
    {
        ValidateGlobals("{}", mode).Summary().Should().Equal((severity, IssueCodes.ValueRequired, "values.siteName.nl"));
    }

    [Fact]
    public void ValidateGlobals_StructuralProblems_AreErrors()
    {
        var values = $$"""
            { "siteName": { "nl": "Example" }, "primary": "blue", "radius": 25, "footer": "x",
              "socials": [ { "id": "{{Guid.CreateVersion7()}}", "values": { "badge": { "nl": { "mediaId": "{{Guid.CreateVersion7()}}" } } } } ] }
            """;

        ValidateGlobals(values).Summary().Should().Equal(
            Error(IssueCodes.ValueWrongKind, "values.primary"),
            Error(IssueCodes.NumberOutOfRange, "values.radius"),
            Error(IssueCodes.FieldUnknown, "values.footer"),
            Error(IssueCodes.MediaNotFound, "values.socials[0].values.badge.nl.mediaId"));
    }

    [Fact]
    public void HasErrors_IsTrueOnlyWithAnError()
    {
        var warning = new Issue(IssueSeverity.Warning, IssueCodes.SlugRequired, "w", "localized.nl.slug");
        var error = new Issue(IssueSeverity.Error, IssueCodes.SlugInvalid, "e", "localized.nl.slug");

        Array.Empty<Issue>().HasErrors().Should().BeFalse();
        new[] { warning }.HasErrors().Should().BeFalse();
        new[] { warning, error }.HasErrors().Should().BeTrue();
    }

    [Theory]
    [InlineData(ValidationMode.Draft, IssueSeverity.Warning)]
    [InlineData(ValidationMode.Publish, IssueSeverity.Error)]
    public void IssueCollector_GradesIncompleteContentByItsMode(ValidationMode mode, IssueSeverity severity)
    {
        var issues = new IssueCollector(mode);

        issues.Incomplete("values.title.nl", IssueCodes.ValueRequired, "Required.");

        issues.Mode.Should().Be(mode);
        issues.Issues.Should().ContainSingle().Which.Should().Be(new Issue(severity, IssueCodes.ValueRequired, "Required.", "values.title.nl"));
        issues.HasErrors.Should().Be(severity == IssueSeverity.Error);
    }

    [Fact]
    public void IssueCollector_KeepsErrorsAndWarningsInOrder()
    {
        var issues = new IssueCollector(ValidationMode.Draft);

        issues.Warning("a", IssueCodes.LanguageUnknown, "w");
        issues.Error("b", IssueCodes.FieldUnknown, "e");

        issues.Issues.Summary().Should().Equal(Warning(IssueCodes.LanguageUnknown, "a"), Error(IssueCodes.FieldUnknown, "b"));
        issues.HasErrors.Should().BeTrue();
    }

    [Fact]
    public void IssueCodes_All_ListsEveryCodeOnce()
    {
        var declared = typeof(IssueCodes).GetFields()
            .Where(field => field.IsLiteral)
            .Select(field => (string)field.GetRawConstantValue()!);

        IssueCodes.All.Should().OnlyHaveUniqueItems().And.BeEquivalentTo(declared);
    }

    private static PageDocument Page(params Section[] sections) => DomainFixtures.Document(("nl", "over")).WithSections(sections);

    private static IReadOnlyList<Issue> ValidatePage(PageDocument document, ValidationMode mode = ValidationMode.Draft) =>
        Validator.ValidatePage(document, new PageIdentity(Guid.CreateVersion7(), IsHome: false), Context, mode);

    private static IReadOnlyList<Issue> ValidateGlobals(string values, ValidationMode mode = ValidationMode.Draft) =>
        Validator.ValidateGlobals(new GlobalsDocument { Values = DomainFixtures.Json(values) }, Context, mode);
}
