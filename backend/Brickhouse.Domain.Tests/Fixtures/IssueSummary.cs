using Brickhouse.Domain.Documents;

namespace Brickhouse.Domain.Tests.Fixtures;

/// <summary>Issues as (severity, code, path), so a test can compare them exactly and read the failure.</summary>
public static class IssueSummary
{
    public static (IssueSeverity Severity, string Code, string Path) Error(string code, string path) => (IssueSeverity.Error, code, path);

    public static (IssueSeverity Severity, string Code, string Path) Warning(string code, string path) => (IssueSeverity.Warning, code, path);

    public static IReadOnlyList<(IssueSeverity Severity, string Code, string Path)> Summary(this IEnumerable<Issue> issues) =>
        [.. issues.Select(issue => (issue.Severity, issue.Code, issue.Path))];
}
