namespace Brickhouse.Domain.ContentModel;

/// <summary>
/// The section library and the site-wide fields: <c>ContentModel/section-types.json</c>, the single
/// source of truth for what documents may contain.
/// </summary>
public sealed class ContentModelDefinition
{
    public required int Version { get; init; }
    public IReadOnlyList<SectionType> SectionTypes { get; init; } = [];
    public GlobalsDefinition Globals { get; init; } = new();

    public SectionType? FindSectionType(string type) =>
        SectionTypes.FirstOrDefault(sectionType => sectionType.Type == type);
}

public sealed class GlobalsDefinition
{
    public IReadOnlyList<FieldDefinition> Fields { get; init; } = [];
}
