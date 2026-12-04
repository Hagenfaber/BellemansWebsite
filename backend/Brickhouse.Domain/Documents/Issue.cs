namespace Brickhouse.Domain.Documents;

/// <summary>
/// A problem with a document. <see cref="Code"/> is stable so the admin can show its own text;
/// <see cref="Path"/> points at the value, such as <c>sections[2].values.title.nl</c> or <c>localized.en.slug</c>.
/// </summary>
public sealed record Issue(IssueSeverity Severity, string Code, string Message, string Path);

public enum IssueSeverity
{
    Error,
    Warning,
}

/// <summary>
/// Saving a draft accepts incomplete content (warnings) but refuses structural errors; publishing
/// also refuses incomplete content.
/// </summary>
public enum ValidationMode
{
    Draft,
    Publish,
}
