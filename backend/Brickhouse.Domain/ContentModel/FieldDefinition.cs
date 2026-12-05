using System.Text.Json;

namespace Brickhouse.Domain.ContentModel;

/// <summary>One field of a section type, of a list item, or of the globals.</summary>
public sealed class FieldDefinition
{
    public required string Name { get; init; }
    public required FieldKind Kind { get; init; }
    public required string Label { get; init; }
    public string? Help { get; init; }
    public bool Required { get; init; }
    public bool? Translatable { get; init; }
    public int? MaxLength { get; init; }
    public IReadOnlyList<FieldOption> Options { get; init; } = [];
    public JsonElement? Default { get; init; }
    public int? MinItems { get; init; }
    public int? MaxItems { get; init; }
    public string? ItemLabel { get; init; }

    /// <summary>The tab or section the admin shows the field in, such as <c>theme</c>; the value is unaffected.</summary>
    public string? Group { get; init; }

    /// <summary>The smallest value of a <see cref="FieldKind.Number"/>.</summary>
    public double? Min { get; init; }

    /// <summary>The largest value of a <see cref="FieldKind.Number"/>.</summary>
    public double? Max { get; init; }

    /// <summary>The increment of a <see cref="FieldKind.Number"/>, from <see cref="Min"/> (or 0).</summary>
    public double? Step { get; init; }

    /// <summary>
    /// What the admin's SEO content analysis makes of the value: a heading (<c>h1</c>, <c>h2</c>, <c>h3</c>,
    /// text kinds only) or nothing (<c>ignore</c>); null is body text. See <see cref="SeoRoles"/>.
    /// </summary>
    public string? SeoRole { get; init; }

    /// <summary>The fields of each item of a <see cref="FieldKind.List"/>.</summary>
    public IReadOnlyList<FieldDefinition> Fields { get; init; } = [];

    /// <summary>Whether the value is a language map. A list never is; its items' fields decide.</summary>
    public bool IsTranslatable => Kind != FieldKind.List && (Translatable ?? Kind.IsTranslatableByDefault());

    /// <summary>The longest string this field accepts, for the string kinds.</summary>
    public int? EffectiveMaxLength => Kind.LengthLimit() is { } limit ? Math.Min(MaxLength ?? limit, limit) : null;

    /// <summary>A required field with a default is satisfied by the default when it has no value.</summary>
    public bool HasDefault => Default is { ValueKind: not (JsonValueKind.Null or JsonValueKind.Undefined) };

    public bool AllowsOption(string value) => Options.Any(option => option.Value == value);
}
