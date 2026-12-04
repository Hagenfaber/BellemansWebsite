using System.Text.Json;
using System.Text.Json.Nodes;

namespace Brickhouse.Domain.Documents;

/// <summary>New ids for a copy, so a duplicated page shares no section or list item id with its original.</summary>
public static class DocumentIds
{
    private const string IdProperty = "id";
    private const string ValuesProperty = "values";

    public static PageDocument Regenerate(PageDocument document) => document with
    {
        Sections = [.. document.Sections.Select(section => section with
        {
            Id = Guid.CreateVersion7(),
            Values = RegenerateItemIds(section.Values),
        })],
    };

    private static JsonElement RegenerateItemIds(JsonElement values)
    {
        var node = JsonNode.Parse(values.GetRawText());
        Visit(node);
        return JsonSerializer.SerializeToElement(node, DocumentJson.Options);
    }

    private static void Visit(JsonNode? node)
    {
        if (node is JsonArray array)
        {
            foreach (var item in array)
            {
                RenewIfListItem(item);
                Visit(item);
            }

            return;
        }

        if (node is JsonObject obj)
        {
            foreach (var property in obj.ToList())
            {
                Visit(property.Value);
            }
        }
    }

    private static void RenewIfListItem(JsonNode? item)
    {
        if (item is JsonObject obj && obj.ContainsKey(IdProperty) && obj.ContainsKey(ValuesProperty))
        {
            obj[IdProperty] = Guid.CreateVersion7().ToString();
        }
    }
}
