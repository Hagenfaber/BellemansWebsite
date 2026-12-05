using AwesomeAssertions;
using Brickhouse.Domain.ContentModel;
using Brickhouse.Domain.Tests.Fixtures;

namespace Brickhouse.Domain.Tests.ContentModel;

public class ContentModelSchemaValidatorTests
{
    [Fact]
    public void Validate_TheTestLibrary_FindsNoProblem()
    {
        ContentModelSchemaValidator.Validate(TestContentModel.Definition).Should().BeEmpty();
    }

    [Fact]
    public void Validate_DuplicateSectionType_IsAProblem()
    {
        var model = new ContentModelDefinition { Version = 1, SectionTypes = [Section("hero"), Section("hero")] };

        ContentModelSchemaValidator.Validate(model).Should().Equal("Duplicate section type 'hero'.");
    }

    [Theory]
    [InlineData("Hero")]
    [InlineData("hero-banner")]
    [InlineData("1hero")]
    [InlineData("")]
    public void Validate_InvalidSectionTypeName_IsAProblem(string type)
    {
        var problems = ContentModelSchemaValidator.Validate(new ContentModelDefinition { Version = 1, SectionTypes = [Section(type)] });

        problems.Should().Equal($"Section type '{type}' is not a valid name.");
    }

    [Fact]
    public void Validate_UnknownCategory_IsAProblem()
    {
        var sectionType = new SectionType { Type = "hero", Label = "Hero", Category = "footer" };

        var problems = ContentModelSchemaValidator.Validate(new ContentModelDefinition { Version = 1, SectionTypes = [sectionType] });

        problems.Should().Equal("Section type 'hero' has unknown category 'footer'.");
    }

    [Fact]
    public void Validate_EveryKnownCategory_IsAccepted()
    {
        var sectionTypes = ContentModelSchemaValidator.Categories
            .Select(category => new SectionType { Type = category, Label = category, Category = category })
            .ToList();

        ContentModelSchemaValidator.Validate(new ContentModelDefinition { Version = 1, SectionTypes = sectionTypes }).Should().BeEmpty();
    }

    [Fact]
    public void Validate_DuplicateField_IsAProblem()
    {
        Validate(Field("title"), Field("title")).Should().Equal("Duplicate field of hero 'title'.");
    }

    [Theory]
    [InlineData("Title")]
    [InlineData("call-to-action")]
    [InlineData("_title")]
    public void Validate_InvalidFieldName_IsAProblem(string name)
    {
        Validate(Field(name)).Should().Equal($"Field 'hero.{name}' is not a valid name.");
    }

    [Theory]
    [InlineData(FieldKind.Text, 0)]
    [InlineData(FieldKind.Text, 501)]
    [InlineData(FieldKind.LongText, 20_001)]
    [InlineData(FieldKind.Markdown, 20_001)]
    [InlineData(FieldKind.Image, 10)]
    public void Validate_MaxLengthOutsideTheKindsLimit_IsAProblem(FieldKind kind, int maxLength)
    {
        var problems = Validate(new FieldDefinition { Name = "value", Kind = kind, Label = "Value", MaxLength = maxLength });

        problems.Should().ContainSingle().Which.Should().Contain($"has maxLength {maxLength}");
    }

    [Theory]
    [InlineData(FieldKind.Text, 1)]
    [InlineData(FieldKind.Text, 500)]
    [InlineData(FieldKind.LongText, 20_000)]
    public void Validate_MaxLengthWithinTheKindsLimit_IsAccepted(FieldKind kind, int maxLength)
    {
        Validate(new FieldDefinition { Name = "value", Kind = kind, Label = "Value", MaxLength = maxLength }).Should().BeEmpty();
    }

    [Theory]
    [InlineData(FieldKind.Color)]
    [InlineData(FieldKind.Number)]
    public void Validate_TranslatableColorOrNumber_IsAProblem(FieldKind kind)
    {
        var problems = Validate(new FieldDefinition { Name = "value", Kind = kind, Label = "Value", Translatable = true });

        problems.Should().ContainSingle().Which.Should().Contain("cannot be translatable");
    }

    [Fact]
    public void Validate_SelectWithoutOptions_IsAProblem()
    {
        Validate(Field("layout", FieldKind.Select)).Should().Equal("Select field 'hero.layout' has no options.");
    }

    [Fact]
    public void Validate_IconWithoutOptions_IsAccepted()
    {
        Validate(Field("icon", FieldKind.Icon)).Should().BeEmpty();
    }

    [Fact]
    public void Validate_ListInsideAList_IsAProblem()
    {
        var inner = List("tags", Field("label"));

        Validate(List("cards", inner)).Should().Equal("List field 'hero.cards.tags' is inside a list; lists cannot nest.");
    }

    [Fact]
    public void Validate_TranslatableList_IsAProblem()
    {
        var list = new FieldDefinition { Name = "cards", Kind = FieldKind.List, Label = "Cards", Translatable = true, Fields = [Field("title")] };

        Validate(list).Should().Equal("List field 'hero.cards' cannot be translatable; its items' fields decide.");
    }

    [Fact]
    public void Validate_ListWithoutItemFields_IsAProblem()
    {
        Validate(List("cards")).Should().Equal("List field 'hero.cards' has no item fields.");
    }

    [Fact]
    public void Validate_ProblemInAListItemField_NamesItsPath()
    {
        Validate(List("cards", Field("Title"))).Should().Equal("Field 'hero.cards.Title' is not a valid name.");
    }

    [Theory]
    [InlineData(5.0, 1.0, null)]
    [InlineData(null, null, 0.0)]
    [InlineData(0.0, 10.0, -1.0)]
    public void Validate_NumberWithInvertedBoundsOrNonPositiveStep_IsAProblem(double? min, double? max, double? step)
    {
        var number = new FieldDefinition { Name = "columns", Kind = FieldKind.Number, Label = "Columns", Min = min, Max = max, Step = step };

        Validate(number).Should().Equal("Number field 'hero.columns' needs min ≤ max and a positive step.");
    }

    [Theory]
    [InlineData(1.0, 4.0, 1.0)]
    [InlineData(null, 24.0, null)]
    [InlineData(2.0, 2.0, 0.5)]
    public void Validate_NumberWithConsistentBounds_IsAccepted(double? min, double? max, double? step)
    {
        var number = new FieldDefinition { Name = "columns", Kind = FieldKind.Number, Label = "Columns", Min = min, Max = max, Step = step };

        Validate(number).Should().BeEmpty();
    }

    [Fact]
    public void Validate_BoundsOnAFieldThatIsNotANumber_IsAProblem()
    {
        var text = new FieldDefinition { Name = "title", Kind = FieldKind.Text, Label = "Title", Min = 1 };

        Validate(text).Should().Equal("Field 'hero.title' has min, max or step but is not a number field.");
    }

    [Theory]
    [InlineData("Theme")]
    [InlineData("theme tab")]
    [InlineData("")]
    public void Validate_InvalidGroupName_IsAProblem(string group)
    {
        var field = new FieldDefinition { Name = "accent", Kind = FieldKind.Color, Label = "Accent", Group = group };

        Validate(field).Should().Equal($"Field 'hero.accent' has group '{group}', which is not a valid name.");
    }

    [Theory]
    [InlineData(FieldKind.Text, "h1")]
    [InlineData(FieldKind.Text, "h2")]
    [InlineData(FieldKind.LongText, "h3")]
    [InlineData(FieldKind.Text, "ignore")]
    [InlineData(FieldKind.Markdown, "ignore")]
    [InlineData(FieldKind.Image, "ignore")]
    [InlineData(FieldKind.List, "ignore")]
    public void Validate_SeoRoleThatFitsTheKind_IsAccepted(FieldKind kind, string role)
    {
        var field = kind == FieldKind.List ? List("title", Field("text")) : Field("title", kind);

        Validate(WithSeoRole(field, role)).Should().BeEmpty();
    }

    [Theory]
    [InlineData("H1")]
    [InlineData("h4")]
    [InlineData("heading")]
    [InlineData("")]
    public void Validate_UnknownSeoRole_IsAProblem(string role)
    {
        Validate(WithSeoRole(Field("title"), role)).Should().Equal(
            $"Field 'hero.title' has seoRole '{role}'; use one of h1, h2, h3, ignore.");
    }

    [Theory]
    [InlineData(FieldKind.Markdown)]
    [InlineData(FieldKind.Link)]
    [InlineData(FieldKind.Image)]
    [InlineData(FieldKind.Select)]
    public void Validate_HeadingSeoRoleOnAKindThatIsNotPlainText_IsAProblem(FieldKind kind)
    {
        var field = new FieldDefinition
        {
            Name = "title",
            Kind = kind,
            Label = "Title",
            SeoRole = "h2",
            Options = [new FieldOption("a", null)],
        };

        Validate(field).Should().Equal("Field 'hero.title' has seoRole 'h2', but only a text or longText field can be a heading.");
    }

    [Fact]
    public void Validate_SeoRoleOfAListItemField_IsChecked()
    {
        Validate(List("items", WithSeoRole(Field("title"), "h5"))).Should().Equal(
            "Field 'hero.items.title' has seoRole 'h5'; use one of h1, h2, h3, ignore.");
    }

    [Fact]
    public void Validate_GlobalFields_AreCheckedToo()
    {
        var model = new ContentModelDefinition
        {
            Version = 1,
            Globals = new GlobalsDefinition { Fields = [Field("SiteName"), Field("layout", FieldKind.Select)] },
        };

        ContentModelSchemaValidator.Validate(model).Should().Equal(
            "Field 'globals.SiteName' is not a valid name.", "Select field 'globals.layout' has no options.");
    }

    private static IReadOnlyList<string> Validate(params FieldDefinition[] fields) =>
        ContentModelSchemaValidator.Validate(new ContentModelDefinition
        {
            Version = 1,
            SectionTypes = [new SectionType { Type = "hero", Label = "Hero", Category = "hero", Fields = fields }],
        });

    private static SectionType Section(string type) => new() { Type = type, Label = type, Category = "content" };

    private static FieldDefinition Field(string name, FieldKind kind = FieldKind.Text) => new() { Name = name, Kind = kind, Label = name };

    private static FieldDefinition WithSeoRole(FieldDefinition field, string role) => new()
    {
        Name = field.Name,
        Kind = field.Kind,
        Label = field.Label,
        Fields = field.Fields,
        SeoRole = role,
    };

    private static FieldDefinition List(string name, params FieldDefinition[] fields) =>
        new() { Name = name, Kind = FieldKind.List, Label = name, Fields = fields };
}
