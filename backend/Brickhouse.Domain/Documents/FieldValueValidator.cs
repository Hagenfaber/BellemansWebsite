using System.Diagnostics;
using System.Text.Json;
using System.Text.RegularExpressions;
using Brickhouse.Domain.ContentModel;
using Brickhouse.Domain.Languages;
using Brickhouse.Domain.Media;

namespace Brickhouse.Domain.Documents;

/// <summary>
/// Checks field values against their definitions: a language map for translatable fields, the raw
/// value otherwise, <c>[{ id, values }]</c> for lists. Structural problems are errors; missing
/// required content is graded by the collector's mode.
/// </summary>
public sealed partial class FieldValueValidator(DocumentValidationContext context, IssueCollector issues)
{
    private static readonly string[] UrlSchemes = ["https", "http", "mailto", "tel"];

    public void ValidateValues(JsonElement values, IReadOnlyList<FieldDefinition> fields, string path)
    {
        if (values.ValueKind != JsonValueKind.Object)
        {
            issues.Error(path, IssueCodes.ValuesNotObject, "The values must be an object of field values.");
            return;
        }

        foreach (var property in values.EnumerateObject())
        {
            var field = fields.FirstOrDefault(candidate => candidate.Name == property.Name);
            var fieldPath = $"{path}.{property.Name}";
            if (field is null)
            {
                issues.Error(fieldPath, IssueCodes.FieldUnknown, $"There is no field '{property.Name}' here.");
                continue;
            }

            ValidateField(field, property.Value, fieldPath);
        }

        foreach (var field in fields.Where(field => field.Required && !field.HasDefault))
        {
            CheckRequired(field, values, $"{path}.{field.Name}");
        }
    }

    /// <summary>Whether a language code is well-formed; an unknown but valid code is a warning.</summary>
    public bool CheckLanguage(string code, string path)
    {
        if (!Language.IsValidCode(code))
        {
            issues.Error(path, IssueCodes.LanguageInvalid, $"'{code}' is not a language code.");
            return false;
        }

        if (!context.LanguageCodes.Contains(code))
        {
            issues.Warning(path, IssueCodes.LanguageUnknown, $"There is no language '{code}'; its values are ignored.");
        }

        return true;
    }

    public void ValidateImageReference(ImageReference image, string path)
    {
        CheckLength(image.Alt, FieldKinds.AltMaxLength, $"{path}.alt");
        CheckMedia(image.MediaId, MediaKind.Image, $"{path}.mediaId");
    }

    public void CheckLength(string? value, int maxLength, string path)
    {
        if (value is not null && value.Length > maxLength)
        {
            issues.Error(path, IssueCodes.ValueTooLong, $"At most {maxLength} characters.");
        }
    }

    private void ValidateField(FieldDefinition field, JsonElement value, string path)
    {
        if (value.ValueKind == JsonValueKind.Null)
        {
            return;
        }

        if (field.Kind == FieldKind.List)
        {
            ValidateList(field, value, path);
            return;
        }

        if (field.IsTranslatable)
        {
            ValidateLanguageMap(field, value, path);
            return;
        }

        ValidateSingleValue(field, value, path);
    }

    private void ValidateLanguageMap(FieldDefinition field, JsonElement value, string path)
    {
        if (value.ValueKind != JsonValueKind.Object)
        {
            issues.Error(path, IssueCodes.ValueNotLanguageMap, $"'{field.Label}' needs a value per language, such as {{ \"nl\": … }}.");
            return;
        }

        foreach (var entry in value.EnumerateObject())
        {
            var entryPath = $"{path}.{entry.Name}";
            if (CheckLanguage(entry.Name, entryPath) && entry.Value.ValueKind != JsonValueKind.Null)
            {
                ValidateSingleValue(field, entry.Value, entryPath);
            }
        }
    }

    private void ValidateSingleValue(FieldDefinition field, JsonElement value, string path)
    {
        switch (field.Kind)
        {
            case FieldKind.Text or FieldKind.LongText:
                ValidateString(field, value, path);
                break;
            case FieldKind.Markdown:
                ValidateMarkdown(field, value, path);
                break;
            case FieldKind.Image or FieldKind.Video:
                ValidateMedia(field.Kind, value, path);
                break;
            case FieldKind.Link:
                ValidateLink(value, path);
                break;
            case FieldKind.Icon or FieldKind.Select:
                ValidateOption(field, value, path);
                break;
            case FieldKind.Boolean:
                ExpectKind(value.ValueKind is JsonValueKind.True or JsonValueKind.False, path, "true or false");
                break;
            case FieldKind.Color:
                ExpectKind(value.ValueKind == JsonValueKind.String && ColorPattern().IsMatch(value.GetString()!), path, "a colour like #1a2b3c");
                break;
            case FieldKind.Number:
                ValidateNumber(field, value, path);
                break;
            default:
                throw new UnreachableException($"A {field.Kind} value is not a single value.");
        }
    }

    private bool ValidateString(FieldDefinition field, JsonElement value, string path)
    {
        if (!ExpectKind(value.ValueKind == JsonValueKind.String, path, "text"))
        {
            return false;
        }

        var text = value.GetString()!;
        CheckLength(text, field.EffectiveMaxLength ?? FieldKinds.TextMaxLength, path);
        if (field.Kind == FieldKind.Text && text.AsSpan().IndexOfAny('\r', '\n') >= 0)
        {
            issues.Error(path, IssueCodes.ValueNotSingleLine, "This text must fit on one line.");
        }

        return true;
    }

    private void ValidateMarkdown(FieldDefinition field, JsonElement value, string path)
    {
        if (ValidateString(field, value, path) && HtmlTag().IsMatch(value.GetString()!))
        {
            issues.Error(path, IssueCodes.MarkdownRawHtml, "Markdown may not contain HTML tags.");
        }
    }

    private void ValidateMedia(FieldKind kind, JsonElement value, string path)
    {
        if (!ExpectKind(JsonValues.TryGetGuid(value, "mediaId", out var mediaId), path, "a media reference { mediaId }"))
        {
            return;
        }

        var expected = kind == FieldKind.Image ? MediaKind.Image : MediaKind.Video;
        if (expected == MediaKind.Image)
        {
            CheckOptionalString(value, "alt", FieldKinds.AltMaxLength, $"{path}.alt");
        }

        CheckMedia(mediaId, expected, $"{path}.mediaId");
    }

    private void CheckMedia(Guid mediaId, MediaKind expected, string path)
    {
        if (!context.Media.TryGetValue(mediaId, out var actual))
        {
            issues.Error(path, IssueCodes.MediaNotFound, "This file is not in the media library.");
            return;
        }

        if (actual != expected)
        {
            issues.Error(path, IssueCodes.MediaWrongKind, $"Choose a {expected.ToString().ToLowerInvariant()} here.");
        }
    }

    private void ValidateLink(JsonElement value, string path)
    {
        if (!ExpectKind(value.ValueKind == JsonValueKind.Object, path, "a link { label, target }"))
        {
            return;
        }

        CheckOptionalString(value, "label", FieldKinds.LinkLabelMaxLength, $"{path}.label");
        var target = JsonValues.PropertyOrUndefined(value, "target");
        if (target.ValueKind is JsonValueKind.Undefined or JsonValueKind.Null)
        {
            issues.Incomplete($"{path}.target", IssueCodes.LinkTargetMissing, "Choose where the link goes.");
            return;
        }

        ValidateLinkTarget(target, $"{path}.target");
    }

    private void ValidateLinkTarget(JsonElement target, string path)
    {
        JsonValues.TryGetString(target, "kind", out var kind);
        if (kind == "page")
        {
            ValidatePageTarget(target, path);
            return;
        }

        if (kind == "url")
        {
            ValidateUrlTarget(target, path);
            return;
        }

        issues.Error(path, IssueCodes.ValueWrongKind, "A link target is { kind: \"page\", pageId } or { kind: \"url\", url }.");
    }

    private void ValidatePageTarget(JsonElement target, string path)
    {
        if (!ExpectKind(JsonValues.TryGetGuid(target, "pageId", out var pageId), $"{path}.pageId", "a page id"))
        {
            return;
        }

        if (!context.PageIds.Contains(pageId))
        {
            issues.Incomplete($"{path}.pageId", IssueCodes.LinkPageNotFound, "The linked page no longer exists.");
        }
    }

    private void ValidateUrlTarget(JsonElement target, string path)
    {
        var valid = JsonValues.TryGetString(target, "url", out var url)
            && Uri.TryCreate(url, UriKind.Absolute, out var uri)
            && UrlSchemes.Contains(uri.Scheme);
        if (!valid)
        {
            issues.Error($"{path}.url", IssueCodes.LinkInvalidUrl, "Use an https, http, mailto or tel address.");
        }
    }

    private void ValidateOption(FieldDefinition field, JsonElement value, string path)
    {
        if (!ExpectKind(value.ValueKind == JsonValueKind.String, path, "one of the options"))
        {
            return;
        }

        var option = value.GetString()!;
        var allowed = field.Options.Count > 0 ? field.AllowsOption(option) : IconName().IsMatch(option);
        if (!allowed)
        {
            issues.Error(path, IssueCodes.ValueNotAnOption, $"'{option}' is not one of the options of '{field.Label}'.");
        }
    }

    private void ValidateNumber(FieldDefinition field, JsonElement value, string path)
    {
        if (!ExpectKind(value.ValueKind == JsonValueKind.Number, path, "a number"))
        {
            return;
        }

        var number = value.GetDouble();
        if (number < field.Min || number > field.Max)
        {
            issues.Error(path, IssueCodes.NumberOutOfRange, $"Between {field.Min} and {field.Max}.");
            return;
        }

        // The step is the editor's granularity, not a rule on stored data: a value between steps (a
        // coordinate with more decimals, say) is a warning and is kept as it is.
        if (field.Step is { } step && !IsOnStep(number, field.Min ?? 0, step))
        {
            issues.Warning(path, IssueCodes.NumberOffStep, $"Not a multiple of {step}; editors can only enter multiples.");
        }
    }

    /// <summary>Exact decimal arithmetic, so 0.3 counts as a multiple of 0.1 from 0.</summary>
    private static bool IsOnStep(double number, double start, double step)
    {
        if (!IsDecimal(number) || !IsDecimal(start) || !IsDecimal(step))
        {
            return true;
        }

        return ((decimal)number - (decimal)start) % (decimal)step == 0;
    }

    private static bool IsDecimal(double value) => Math.Abs(value) < (double)decimal.MaxValue / 2;

    private void ValidateList(FieldDefinition field, JsonElement value, string path)
    {
        if (!ExpectKind(value.ValueKind == JsonValueKind.Array, path, "a list of items"))
        {
            return;
        }

        var count = value.GetArrayLength();
        if (count > field.MaxItems)
        {
            issues.Error(path, IssueCodes.ListTooMany, $"At most {field.MaxItems} items.");
        }

        if (count < field.MinItems)
        {
            issues.Incomplete(path, IssueCodes.ListTooFew, $"At least {field.MinItems} items.");
        }

        var ids = new HashSet<Guid>();
        var index = 0;
        foreach (var item in value.EnumerateArray())
        {
            ValidateListItem(field, item, $"{path}[{index++}]", ids);
        }
    }

    private void ValidateListItem(FieldDefinition field, JsonElement item, string path, HashSet<Guid> ids)
    {
        if (!JsonValues.TryGetGuid(item, "id", out var id))
        {
            issues.Error(path, IssueCodes.ListInvalidItem, "Each item needs an id and its values.");
            return;
        }

        if (!ids.Add(id))
        {
            issues.Error($"{path}.id", IssueCodes.ListDuplicateItemId, "Two items share an id.");
        }

        var values = DocumentJson.ObjectOrEmpty(JsonValues.PropertyOrUndefined(item, "values"));
        ValidateValues(values, field.Fields, $"{path}.values");
    }

    private void CheckRequired(FieldDefinition field, JsonElement values, string path)
    {
        if (IsPresent(field, values))
        {
            return;
        }

        var target = field.IsTranslatable ? $"{path}.{context.DefaultLanguage}" : path;
        issues.Incomplete(target, IssueCodes.ValueRequired, $"'{field.Label}' is required.");
    }

    private bool IsPresent(FieldDefinition field, JsonElement values)
    {
        var value = JsonValues.PropertyOrUndefined(values, field.Name);
        if (field.Kind == FieldKind.List || !field.IsTranslatable)
        {
            return JsonValues.HasContent(value);
        }

        return JsonValues.HasContent(JsonValues.PropertyOrUndefined(value, context.DefaultLanguage));
    }

    private void CheckOptionalString(JsonElement value, string name, int maxLength, string path)
    {
        var property = JsonValues.PropertyOrUndefined(value, name);
        if (property.ValueKind is JsonValueKind.Undefined or JsonValueKind.Null)
        {
            return;
        }

        if (ExpectKind(property.ValueKind == JsonValueKind.String, path, "text"))
        {
            CheckLength(property.GetString(), maxLength, path);
        }
    }

    private bool ExpectKind(bool matches, string path, string expected)
    {
        if (!matches)
        {
            issues.Error(path, IssueCodes.ValueWrongKind, $"Expected {expected}.");
        }

        return matches;
    }

    /// <summary>An HTML tag or comment; an autolink such as &lt;https://example.com&gt; is not one.</summary>
    [GeneratedRegex(@"<(!--|/?[a-zA-Z][a-zA-Z0-9-]*(\s[^<>]*)?/?>)")]
    private static partial Regex HtmlTag();

    [GeneratedRegex("^[a-z0-9]+(-[a-z0-9]+)*$")]
    private static partial Regex IconName();

    [GeneratedRegex("^#[0-9a-fA-F]{6}$")]
    private static partial Regex ColorPattern();
}
