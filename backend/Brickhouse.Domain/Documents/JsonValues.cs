using System.Text.Json;

namespace Brickhouse.Domain.Documents;

/// <summary>Safe reads of a property of a JSON object; none of these throw on a value of the wrong kind.</summary>
public static class JsonValues
{
    public static bool TryGetString(JsonElement element, string name, out string value)
    {
        value = string.Empty;
        if (element.ValueKind != JsonValueKind.Object
            || !element.TryGetProperty(name, out var property)
            || property.ValueKind != JsonValueKind.String)
        {
            return false;
        }

        value = property.GetString()!;
        return true;
    }

    public static bool TryGetGuid(JsonElement element, string name, out Guid value)
    {
        value = Guid.Empty;
        return TryGetString(element, name, out var text) && Guid.TryParse(text, out value) && value != Guid.Empty;
    }

    public static JsonElement PropertyOrUndefined(JsonElement element, string name) =>
        element.ValueKind == JsonValueKind.Object && element.TryGetProperty(name, out var property) ? property : default;

    /// <summary>Null, absent, an empty or blank string: nothing an editor would call a value.</summary>
    public static bool HasContent(JsonElement value) => value.ValueKind switch
    {
        JsonValueKind.Undefined or JsonValueKind.Null => false,
        JsonValueKind.String => !string.IsNullOrWhiteSpace(value.GetString()),
        JsonValueKind.Array => value.GetArrayLength() > 0,
        _ => true,
    };
}
