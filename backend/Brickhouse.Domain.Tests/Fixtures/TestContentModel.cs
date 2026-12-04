using Brickhouse.Domain.ContentModel;

namespace Brickhouse.Domain.Tests.Fixtures;

/// <summary>The tests' section library (<c>Fixtures/test-section-types.json</c>), embedded in this assembly.</summary>
public sealed class TestContentModel : IContentModelSource
{
    private const string ResourceName = "Brickhouse.Domain.Tests.Fixtures.test-section-types.json";

    public static readonly ContentModelProvider Provider = new(new TestContentModel());

    public static ContentModelDefinition Definition => Provider.Definition;

    public static IReadOnlyList<FieldDefinition> FieldsOf(string sectionType) => Definition.FindSectionType(sectionType)!.Fields;

    public static FieldDefinition Field(string sectionType, string name) => FieldsOf(sectionType).Single(field => field.Name == name);

    public Stream? Open() => typeof(TestContentModel).Assembly.GetManifestResourceStream(ResourceName);
}
