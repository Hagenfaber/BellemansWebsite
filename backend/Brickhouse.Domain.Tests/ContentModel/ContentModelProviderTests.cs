using System.Text;
using System.Text.Json;
using AwesomeAssertions;
using Brickhouse.Domain.ContentModel;
using Brickhouse.Domain.Tests.Fixtures;
using Moq;

namespace Brickhouse.Domain.Tests.ContentModel;

public class ContentModelProviderTests
{
    [Fact]
    public void Provider_WithTheTestLibrary_ReadsEverySectionTypeAndTheGlobals()
    {
        var provider = TestContentModel.Provider;

        provider.IsPresent.Should().BeTrue();
        provider.Definition.Version.Should().Be(1);
        provider.Definition.SectionTypes.Select(sectionType => sectionType.Type).Should().Equal("hero", "text", "postList");
        provider.Definition.Globals.Fields.Select(field => field.Name).Should().Contain(["siteName", "logo", "socials"]);
        provider.RawJson.Should().Contain("\"sectionTypes\"");
    }

    [Fact]
    public void Provider_WithTheTestLibrary_CoversEveryFieldKind()
    {
        var kinds = TestContentModel.FieldsOf("hero").Select(field => field.Kind).Distinct();

        kinds.Should().BeEquivalentTo(Enum.GetValues<FieldKind>());
    }

    [Fact]
    public void Provider_WithTheTestLibrary_ReadsTheFieldProperties()
    {
        var hero = TestContentModel.Definition.FindSectionType("hero")!;
        var layout = TestContentModel.Field("hero", "layout");
        var cards = TestContentModel.Field("hero", "cards");

        hero.Label.Should().Be("Hero");
        hero.Category.Should().Be("hero");
        hero.Icon.Should().Be("image");
        hero.Description.Should().NotBeNullOrEmpty();
        TestContentModel.Field("hero", "title").Help.Should().Be("The main heading.");
        layout.Options.Should().Equal(new FieldOption("wide", null), new FieldOption("narrow", "Narrow"));
        layout.Default!.Value.GetString().Should().Be("wide");
        cards.MinItems.Should().Be(1);
        cards.MaxItems.Should().Be(3);
        cards.ItemLabel.Should().Be("Card");
        cards.Fields.Should().HaveCount(5);
        TestContentModel.Field("hero", "accent").Group.Should().Be("theme");
        TestContentModel.Field("hero", "opacity").Step.Should().Be(0.1);
    }

    [Fact]
    public void Provider_WithTheTestLibrary_ReadsTheSeoAnnotations()
    {
        TestContentModel.Field("hero", "title").SeoRole.Should().Be(SeoRoles.Heading1);
        TestContentModel.Field("hero", "cards").Fields[0].SeoRole.Should().Be(SeoRoles.Heading3);
        TestContentModel.Field("text", "note").SeoRole.Should().Be(SeoRoles.Ignore);
        TestContentModel.Field("hero", "intro").SeoRole.Should().BeNull();
        TestContentModel.Definition.FindSectionType("text")!.ExcludeFromSeoAnalysis.Should().BeTrue();
        TestContentModel.Definition.FindSectionType("hero")!.ExcludeFromSeoAnalysis.Should().BeFalse();
    }

    [Fact]
    public void Provider_WithoutASectionLibrary_IsAnEmptyModelThatIsNotPresent()
    {
        var source = new Mock<IContentModelSource>();
        source.Setup(candidate => candidate.Open()).Returns((Stream?)null);

        var provider = new ContentModelProvider(source.Object);

        provider.IsPresent.Should().BeFalse();
        provider.Definition.SectionTypes.Should().BeEmpty();
        provider.Definition.Globals.Fields.Should().BeEmpty();
        JsonDocument.Parse(provider.RawJson).RootElement.GetProperty("sectionTypes").GetArrayLength().Should().Be(0);
    }

    [Fact]
    public void Provider_KeepsTheFileVerbatim()
    {
        const string json = """
            // a comment survives in the raw JSON
            { "version": 2, "sectionTypes": [], }
            """;
        var source = new Mock<IContentModelSource>();
        source.Setup(candidate => candidate.Open()).Returns(() => new MemoryStream(Encoding.UTF8.GetBytes(json)));

        var provider = new ContentModelProvider(source.Object);

        provider.RawJson.Should().Be(json);
        provider.Definition.Version.Should().Be(2);
    }

    [Fact]
    public void Parse_InvalidLibrary_ThrowsWithEveryProblem()
    {
        const string json = """
            { "version": 1, "sectionTypes": [
              { "type": "hero", "label": "A", "category": "hero", "fields": [] },
              { "type": "hero", "label": "B", "category": "unknown", "fields": [] }
            ] }
            """;

        var parse = () => ContentModelProvider.Parse(json);

        parse.Should().Throw<InvalidOperationException>()
            .WithMessage("*Duplicate section type 'hero'.*unknown category 'unknown'*");
    }

    [Fact]
    public void Parse_JsonNull_ThrowsBecauseTheLibraryIsEmpty()
    {
        var parse = () => ContentModelProvider.Parse("null");

        parse.Should().Throw<InvalidOperationException>().WithMessage("*empty*");
    }

    [Theory]
    [InlineData("\"slider\"")]
    [InlineData("3")]
    public void Parse_UnknownOrNumericKind_Throws(string kind)
    {
        var json = $$"""
            { "version": 1, "sectionTypes": [ { "type": "hero", "label": "Hero", "category": "hero",
              "fields": [ { "name": "title", "kind": {{kind}}, "label": "Title" } ] } ] }
            """;

        var parse = () => ContentModelProvider.Parse(json);

        parse.Should().Throw<JsonException>();
    }

    [Fact]
    public void Parse_OptionWithoutValue_Throws()
    {
        const string json = """
            { "version": 1, "sectionTypes": [ { "type": "hero", "label": "Hero", "category": "hero",
              "fields": [ { "name": "layout", "kind": "select", "label": "Layout", "options": [ { "label": "Wide" } ] } ] } ] }
            """;

        var parse = () => ContentModelProvider.Parse(json);

        parse.Should().Throw<JsonException>().WithMessage("*needs a value*");
    }

    [Fact]
    public void FindSectionType_UnknownType_IsNull()
    {
        TestContentModel.Definition.FindSectionType("carousel").Should().BeNull();
    }

    [Theory]
    [InlineData("Wide", """{"value":"wide","label":"Wide"}""")]
    [InlineData(null, """{"value":"wide"}""")]
    public void FieldOption_IsWrittenAsAnObject(string? label, string expected)
    {
        JsonSerializer.Serialize(new FieldOption("wide", label)).Should().Be(expected);
    }

    [Fact]
    public void FieldOption_RoundTripsThroughItsConverter()
    {
        var options = JsonSerializer.Deserialize<FieldOption[]>("""["wide", { "value": "narrow", "label": "Narrow" }]""");

        options.Should().Equal(new FieldOption("wide", null), new FieldOption("narrow", "Narrow"));
    }
}
