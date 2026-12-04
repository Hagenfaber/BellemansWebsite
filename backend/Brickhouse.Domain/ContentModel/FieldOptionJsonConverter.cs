using System.Text.Json;
using System.Text.Json.Serialization;

namespace Brickhouse.Domain.ContentModel;

/// <summary>Reads an option written as <c>"target"</c> or as <c>{ "value": "target", "label": "Doelwit" }</c>.</summary>
public sealed class FieldOptionJsonConverter : JsonConverter<FieldOption>
{
    public override FieldOption Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
    {
        if (reader.TokenType == JsonTokenType.String)
        {
            return new FieldOption(reader.GetString()!, null);
        }

        using var document = JsonDocument.ParseValue(ref reader);
        var root = document.RootElement;
        var value = root.TryGetProperty("value", out var v) ? v.GetString() : null;
        var label = root.TryGetProperty("label", out var l) ? l.GetString() : null;
        return new FieldOption(value ?? throw new JsonException("An option needs a value."), label);
    }

    public override void Write(Utf8JsonWriter writer, FieldOption value, JsonSerializerOptions options)
    {
        writer.WriteStartObject();
        writer.WriteString("value", value.Value);
        if (value.Label is not null)
        {
            writer.WriteString("label", value.Label);
        }

        writer.WriteEndObject();
    }
}
