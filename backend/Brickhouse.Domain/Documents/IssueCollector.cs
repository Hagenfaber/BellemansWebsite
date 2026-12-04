namespace Brickhouse.Domain.Documents;

/// <summary>Collects issues while a document is walked; incomplete content is graded by the mode.</summary>
public sealed class IssueCollector(ValidationMode mode)
{
    private readonly List<Issue> _issues = [];

    public ValidationMode Mode => mode;

    public IReadOnlyList<Issue> Issues => _issues;

    public bool HasErrors => _issues.Exists(issue => issue.Severity == IssueSeverity.Error);

    public void Error(string path, string code, string message) =>
        _issues.Add(new Issue(IssueSeverity.Error, code, message, path));

    public void Warning(string path, string code, string message) =>
        _issues.Add(new Issue(IssueSeverity.Warning, code, message, path));

    /// <summary>Content that is missing: fine in a draft, blocking for publication.</summary>
    public void Incomplete(string path, string code, string message)
    {
        var severity = mode == ValidationMode.Publish ? IssueSeverity.Error : IssueSeverity.Warning;
        _issues.Add(new Issue(severity, code, message, path));
    }
}
