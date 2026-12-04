using System.Diagnostics;
using System.Text.Json;
using System.Text.Json.Nodes;
using Brickhouse.Domain.ContentModel;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Media;

namespace Brickhouse.Domain.Site;

/// <summary>
/// Turns stored field values into what the website renders, for one language: a translatable value
/// falls back to the default language when missing or empty; images and videos become URLs with their
/// dimensions; links become hrefs to the target page's path in this language.
/// </summary>
public sealed class ValueResolver(SiteSnapshot snapshot, string language, MediaUrls mediaUrls)
{
    public JsonObject ResolveValues(JsonElement values, IReadOnlyList<FieldDefinition> fields)
    {
        var resolved = new JsonObject();
        foreach (var field in fields)
        {
            resolved[field.Name] = ResolveField(field, JsonValues.PropertyOrUndefined(values, field.Name));
        }

        return resolved;
    }

    public JsonNode? ResolveImage(ImageReference? reference)
    {
        if (reference is null || !snapshot.Media.TryGetValue(reference.MediaId, out var asset) || asset.Kind != MediaKind.Image)
        {
            return null;
        }

        return new JsonObject
        {
            ["mediaId"] = asset.Id,
            ["url"] = mediaUrls.Primary(asset),
            ["srcset"] = mediaUrls.Srcset(asset) ?? string.Empty,
            ["width"] = asset.Width,
            ["height"] = asset.Height,
            ["alt"] = AltFor(reference.Alt, asset),
            ["focalX"] = asset.FocalX,
            ["focalY"] = asset.FocalY,
        };
    }

    private JsonNode? ResolveField(FieldDefinition field, JsonElement value)
    {
        if (field.Kind == FieldKind.List)
        {
            return ResolveList(field, value);
        }

        var chosen = field.IsTranslatable ? PickLanguage(value) : value;
        if (!JsonValues.HasContent(chosen) && field.HasDefault)
        {
            chosen = field.Default!.Value;
        }

        return ResolveSingle(field, chosen);
    }

    /// <summary>The value in this language when it has content, else the default language's, else nothing.</summary>
    private JsonElement PickLanguage(JsonElement map)
    {
        var own = JsonValues.PropertyOrUndefined(map, language);
        return JsonValues.HasContent(own) ? own : JsonValues.PropertyOrUndefined(map, snapshot.DefaultLanguage);
    }

    private JsonNode? ResolveSingle(FieldDefinition field, JsonElement value) => field.Kind switch
    {
        FieldKind.Text or FieldKind.LongText or FieldKind.Markdown => StringOf(value) ?? string.Empty,
        FieldKind.Icon or FieldKind.Select or FieldKind.Color => StringOf(value),
        FieldKind.Boolean => value.ValueKind == JsonValueKind.True,
        FieldKind.Number => value.ValueKind == JsonValueKind.Number ? JsonValue.Create(value.GetDouble()) : null,
        FieldKind.Image => ResolveImage(ImageReferenceOf(value)),
        FieldKind.Video => ResolveVideo(value),
        FieldKind.Link => ResolveLink(value),
        FieldKind.List => throw new UnreachableException("Lists are resolved per item."),
        _ => throw new UnreachableException($"Unknown field kind {field.Kind}."),
    };

    private JsonArray ResolveList(FieldDefinition field, JsonElement value)
    {
        var items = new JsonArray();
        if (value.ValueKind != JsonValueKind.Array)
        {
            return items;
        }

        foreach (var item in value.EnumerateArray())
        {
            var values = DocumentJson.ObjectOrEmpty(JsonValues.PropertyOrUndefined(item, "values"));
            JsonValues.TryGetString(item, "id", out var id);
            items.Add(new JsonObject { ["id"] = id, ["values"] = ResolveValues(values, field.Fields) });
        }

        return items;
    }

    private JsonObject? ResolveVideo(JsonElement value)
    {
        if (!JsonValues.TryGetGuid(value, "mediaId", out var mediaId)
            || !snapshot.Media.TryGetValue(mediaId, out var asset)
            || asset.Kind != MediaKind.Video)
        {
            return null;
        }

        return new JsonObject
        {
            ["mediaId"] = asset.Id,
            ["url"] = mediaUrls.Primary(asset),
            ["contentType"] = asset.ContentType,
        };
    }

    private JsonObject? ResolveLink(JsonElement value)
    {
        var target = JsonValues.PropertyOrUndefined(value, "target");
        var href = HrefOf(target);
        if (href is null)
        {
            return null;
        }

        return new JsonObject
        {
            ["label"] = StringOf(JsonValues.PropertyOrUndefined(value, "label")) ?? string.Empty,
            ["href"] = href,
            ["external"] = !href.StartsWith('/'),
        };
    }

    private string? HrefOf(JsonElement target)
    {
        if (JsonValues.TryGetGuid(target, "pageId", out var pageId))
        {
            var page = snapshot.FindPage(pageId);
            return page is null ? null : snapshot.PathOf(page, language);
        }

        return JsonValues.TryGetString(target, "url", out var url) ? url : null;
    }

    private string AltFor(string? alt, MediaAsset asset)
    {
        if (!string.IsNullOrWhiteSpace(alt))
        {
            return alt;
        }

        return asset.Alt.GetValueOrDefault(language) ?? asset.Alt.GetValueOrDefault(snapshot.DefaultLanguage) ?? string.Empty;
    }

    private static ImageReference? ImageReferenceOf(JsonElement value)
    {
        if (!JsonValues.TryGetGuid(value, "mediaId", out var mediaId))
        {
            return null;
        }

        JsonValues.TryGetString(value, "alt", out var alt);
        return new ImageReference(mediaId, alt);
    }

    private static string? StringOf(JsonElement value) =>
        value.ValueKind == JsonValueKind.String ? value.GetString() : null;
}
