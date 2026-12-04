namespace Brickhouse.Domain.ContentModel;

/// <summary>A kind of section editors can add to a page, with the fields it has.</summary>
public sealed class SectionType
{
    public required string Type { get; init; }
    public required string Label { get; init; }
    public string? Description { get; init; }
    public required string Category { get; init; }
    public string? Icon { get; init; }
    public IReadOnlyList<FieldDefinition> Fields { get; init; } = [];
}
