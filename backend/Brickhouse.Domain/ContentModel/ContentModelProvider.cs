using System.Text.Json;
using System.Text.Json.Serialization;

namespace Brickhouse.Domain.ContentModel;

/// <summary>
/// The section library, read and checked once. <see cref="RawJson"/> is the file verbatim, which the
/// Admin API serves; <see cref="Definition"/> is what validation and rendering use.
/// </summary>
public sealed class ContentModelProvider
{
    private const string EmptyModel = """{ "version": 1, "sectionTypes": [], "globals": { "fields": [] } }""";

    private static readonly JsonSerializerOptions ReadOptions = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter(JsonNamingPolicy.CamelCase, allowIntegerValues: false) },
        ReadCommentHandling = JsonCommentHandling.Skip,
        AllowTrailingCommas = true,
    };

    public ContentModelProvider(IContentModelSource source)
    {
        RawJson = Read(source) ?? EmptyModel;
        IsPresent = !ReferenceEquals(RawJson, EmptyModel);
        Definition = Parse(RawJson);
    }

    public ContentModelDefinition Definition { get; }

    public string RawJson { get; }

    /// <summary>False when no section library was found; the model is then empty.</summary>
    public bool IsPresent { get; }

    public static ContentModelDefinition Parse(string json)
    {
        var definition = JsonSerializer.Deserialize<ContentModelDefinition>(json, ReadOptions)
            ?? throw new InvalidOperationException("The section library is empty.");
        var problems = ContentModelSchemaValidator.Validate(definition);
        if (problems.Count > 0)
        {
            throw new InvalidOperationException(
                "The section library (ContentModel/section-types.json) is invalid: " + string.Join(" ", problems));
        }

        return definition;
    }

    private static string? Read(IContentModelSource source)
    {
        using var stream = source.Open();
        if (stream is null)
        {
            return null;
        }

        using var reader = new StreamReader(stream);
        return reader.ReadToEnd();
    }
}
