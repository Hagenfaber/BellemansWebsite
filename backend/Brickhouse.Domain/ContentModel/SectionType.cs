namespace Brickhouse.Domain.ContentModel;

/// <summary>A kind of section editors can add to a page, with the fields it has.</summary>
public sealed class SectionType
{
    public required string Type { get; init; }
    public required string Label { get; init; }
    public string? Description { get; init; }
    public required string Category { get; init; }
    public string? Icon { get; init; }

    /// <summary>
    /// Whether the admin's SEO content analysis skips the whole section, such as a form whose labels are
    /// not page content.
    /// </summary>
    public bool ExcludeFromSeoAnalysis { get; init; }

    public IReadOnlyList<FieldDefinition> Fields { get; init; } = [];
}
