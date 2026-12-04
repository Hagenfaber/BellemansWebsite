using System.Text.Json;
using System.Text.Json.Serialization;

namespace Brickhouse.Domain.Documents;

/// <summary>
/// How documents are written everywhere: in the database (jsonb), in versions, seed files and the
/// export. camelCase properties, language codes kept as they are, enums by camelCase name.
/// </summary>
public static class DocumentJson
{
    public static readonly JsonSerializerOptions Options = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter(JsonNamingPolicy.CamelCase) },
        ReadCommentHandling = JsonCommentHandling.Skip,
        AllowTrailingCommas = true,
    };

    public static readonly JsonElement EmptyObject = JsonDocument.Parse("{}").RootElement.Clone();

    public static string Serialize<T>(T value) => JsonSerializer.Serialize(value, Options);

    public static T Deserialize<T>(string json) =>
        JsonSerializer.Deserialize<T>(json, Options) ?? throw new JsonException($"The JSON is not a {typeof(T).Name}.");

    public static T Deserialize<T>(Stream json) =>
        JsonSerializer.Deserialize<T>(json, Options) ?? throw new JsonException($"The JSON is not a {typeof(T).Name}.");

    /// <summary>
    /// Two documents are the same when their JSON is: compared structurally, because jsonb stores object
    /// keys in its own order and a document read back must still equal the one that was written.
    /// </summary>
    public static bool AreEqual<T>(T left, T right) =>
        JsonElement.DeepEquals(JsonSerializer.SerializeToElement(left, Options), JsonSerializer.SerializeToElement(right, Options));

    /// <summary>A copy that shares nothing with the original.</summary>
    public static T Clone<T>(T value) => Deserialize<T>(Serialize(value));

    /// <summary><paramref name="value"/>, or an empty object when it was absent from the JSON.</summary>
    public static JsonElement ObjectOrEmpty(JsonElement value) =>
        value.ValueKind == JsonValueKind.Undefined ? EmptyObject : value;
}
