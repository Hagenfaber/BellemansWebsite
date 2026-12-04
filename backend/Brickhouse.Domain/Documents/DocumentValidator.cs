using Brickhouse.Domain.ContentModel;

namespace Brickhouse.Domain.Documents;

/// <summary>Validates page and globals documents against the section library and the site's state.</summary>
public sealed class DocumentValidator(ContentModelProvider contentModel)
{
    public IReadOnlyList<Issue> ValidatePage(
        PageDocument document, PageIdentity page, DocumentValidationContext context, ValidationMode mode)
    {
        var issues = new IssueCollector(mode);
        var values = new FieldValueValidator(context, issues);
        new PageLocalizationValidator(context, issues, values).Validate(document, page);
        ValidateSections(document.Sections, values, issues);
        return issues.Issues;
    }

    public IReadOnlyList<Issue> ValidateGlobals(
        GlobalsDocument document, DocumentValidationContext context, ValidationMode mode)
    {
        var issues = new IssueCollector(mode);
        new FieldValueValidator(context, issues).ValidateValues(document.Values, contentModel.Definition.Globals.Fields, "values");
        return issues.Issues;
    }

    private void ValidateSections(IReadOnlyList<Section> sections, FieldValueValidator values, IssueCollector issues)
    {
        var ids = new HashSet<Guid>();
        for (var index = 0; index < sections.Count; index++)
        {
            var section = sections[index];
            var path = $"sections[{index}]";
            CheckSectionId(section, path, ids, issues);
            var sectionType = contentModel.Definition.FindSectionType(section.Type ?? string.Empty);
            if (sectionType is null)
            {
                issues.Error($"{path}.type", IssueCodes.SectionUnknownType, $"There is no section type '{section.Type}'.");
                continue;
            }

            values.ValidateValues(section.Values, sectionType.Fields, $"{path}.values");
        }
    }

    private static void CheckSectionId(Section section, string path, HashSet<Guid> ids, IssueCollector issues)
    {
        if (section.Id == Guid.Empty)
        {
            issues.Error($"{path}.id", IssueCodes.SectionMissingId, "Every section needs an id.");
            return;
        }

        if (!ids.Add(section.Id))
        {
            issues.Error($"{path}.id", IssueCodes.SectionDuplicateId, "Two sections share an id.");
        }
    }
}

public static class IssueListExtensions
{
    public static bool HasErrors(this IEnumerable<Issue> issues) =>
        issues.Any(issue => issue.Severity == IssueSeverity.Error);
}
