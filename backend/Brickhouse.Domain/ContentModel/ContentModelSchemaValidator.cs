using System.Text.RegularExpressions;

namespace Brickhouse.Domain.ContentModel;

/// <summary>
/// Checks the section library itself: names, kinds, limits and options. A broken library is a code
/// defect, so the problems are reported as plain messages and the host refuses to start.
/// </summary>
public static partial class ContentModelSchemaValidator
{
    public static readonly IReadOnlySet<string> Categories =
        new HashSet<string>(StringComparer.Ordinal) { "hero", "content", "media", "conversion", "contact", "article" };

    public static IReadOnlyList<string> Validate(ContentModelDefinition model)
    {
        var problems = new List<string>();
        CheckUnique(model.SectionTypes.Select(sectionType => sectionType.Type), "section type", problems);
        foreach (var sectionType in model.SectionTypes)
        {
            CheckSectionType(sectionType, problems);
        }

        CheckFields(model.Globals.Fields, "globals", problems, insideList: false);
        return problems;
    }

    private static void CheckSectionType(SectionType sectionType, List<string> problems)
    {
        if (!NamePattern().IsMatch(sectionType.Type))
        {
            problems.Add($"Section type '{sectionType.Type}' is not a valid name.");
        }

        if (!Categories.Contains(sectionType.Category))
        {
            problems.Add($"Section type '{sectionType.Type}' has unknown category '{sectionType.Category}'.");
        }

        CheckFields(sectionType.Fields, sectionType.Type, problems, insideList: false);
    }

    private static void CheckFields(IReadOnlyList<FieldDefinition> fields, string parent, List<string> problems, bool insideList)
    {
        CheckUnique(fields.Select(field => field.Name), $"field of {parent}", problems);
        foreach (var field in fields)
        {
            CheckField(field, $"{parent}.{field.Name}", problems, insideList);
        }
    }

    private static void CheckField(FieldDefinition field, string path, List<string> problems, bool insideList)
    {
        if (!NamePattern().IsMatch(field.Name))
        {
            problems.Add($"Field '{path}' is not a valid name.");
        }

        if (field.MaxLength is { } maxLength && (maxLength < 1 || maxLength > (field.Kind.LengthLimit() ?? 0)))
        {
            problems.Add($"Field '{path}' has maxLength {maxLength}, outside what a {field.Kind} field allows.");
        }

        if (field.Translatable == true && field.Kind is FieldKind.Color or FieldKind.Number)
        {
            problems.Add($"Field '{path}' cannot be translatable: a {field.Kind} is the same in every language.");
        }

        if (field.Kind == FieldKind.Select && field.Options.Count == 0)
        {
            problems.Add($"Select field '{path}' has no options.");
        }

        if (field.Kind == FieldKind.List)
        {
            CheckList(field, path, problems, insideList);
        }

        CheckNumber(field, path, problems);
        CheckGroup(field, path, problems);
        CheckSeoRole(field, path, problems);
    }

    private static void CheckNumber(FieldDefinition field, string path, List<string> problems)
    {
        var hasBounds = field.Min is not null || field.Max is not null || field.Step is not null;
        if (field.Kind != FieldKind.Number)
        {
            if (hasBounds)
            {
                problems.Add($"Field '{path}' has min, max or step but is not a number field.");
            }

            return;
        }

        if (field.Min > field.Max || field.Step <= 0)
        {
            problems.Add($"Number field '{path}' needs min ≤ max and a positive step.");
        }
    }

    private static void CheckGroup(FieldDefinition field, string path, List<string> problems)
    {
        if (field.Group is not null && !NamePattern().IsMatch(field.Group))
        {
            problems.Add($"Field '{path}' has group '{field.Group}', which is not a valid name.");
        }
    }

    private static void CheckSeoRole(FieldDefinition field, string path, List<string> problems)
    {
        if (field.SeoRole is not { } role)
        {
            return;
        }

        if (!SeoRoles.All.Contains(role))
        {
            problems.Add($"Field '{path}' has seoRole '{role}'; use one of {string.Join(", ", SeoRoles.All)}.");
            return;
        }

        if (!SeoRoles.FitsKind(role, field.Kind))
        {
            problems.Add($"Field '{path}' has seoRole '{role}', but only a text or longText field can be a heading.");
        }
    }

    private static void CheckList(FieldDefinition field, string path, List<string> problems, bool insideList)
    {
        if (insideList)
        {
            problems.Add($"List field '{path}' is inside a list; lists cannot nest.");
        }

        if (field.Translatable == true)
        {
            problems.Add($"List field '{path}' cannot be translatable; its items' fields decide.");
        }

        if (field.Fields.Count == 0)
        {
            problems.Add($"List field '{path}' has no item fields.");
        }

        CheckFields(field.Fields, path, problems, insideList: true);
    }

    private static void CheckUnique(IEnumerable<string> names, string what, List<string> problems)
    {
        foreach (var duplicate in names.GroupBy(name => name, StringComparer.Ordinal).Where(group => group.Count() > 1))
        {
            problems.Add($"Duplicate {what} '{duplicate.Key}'.");
        }
    }

    [GeneratedRegex("^[a-z][a-zA-Z0-9]*$")]
    private static partial Regex NamePattern();
}
