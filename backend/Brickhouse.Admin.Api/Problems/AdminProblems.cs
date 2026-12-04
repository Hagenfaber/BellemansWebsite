using Brickhouse.Admin.Api.Controllers.Media.Models;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Media;
using Microsoft.AspNetCore.Mvc;
using Shared.Api.Mvc;

namespace Brickhouse.Admin.Api.Problems;

public static class AdminProblems
{
    private const string IssuesTitle = "The document has errors.";
    private const string MediaInUseTitle = "The file is still used.";

    public static ProblemDetailsResult IssuesProblem(this ControllerBase controller, IReadOnlyList<Issue> issues) =>
        new(Decorate(controller, new IssuesProblemDetails
        {
            Status = StatusCodes.Status400BadRequest,
            Title = IssuesTitle,
            Detail = string.Join("; ", issues.Where(issue => issue.Severity == IssueSeverity.Error).Select(issue => $"{issue.Path}: {issue.Message}")),
            Issues = issues,
        }));

    public static ProblemDetailsResult MediaInUseProblem(this ControllerBase controller, IReadOnlyList<MediaUsage> usages) =>
        new(Decorate(controller, new MediaInUseProblemDetails
        {
            Status = StatusCodes.Status409Conflict,
            Title = MediaInUseTitle,
            Detail = $"The file is used in {usages.Count} places; remove it there first.",
            Usages = [.. usages.Select(MediaUsageResponse.Map)],
        }));

    private static ProblemDetails Decorate(ControllerBase controller, ProblemDetails problem)
    {
        problem.Type = "https://tools.ietf.org/html/rfc9110#section-15.5." + (problem.Status == StatusCodes.Status409Conflict ? "10" : "1");
        problem.Extensions["traceId"] = System.Diagnostics.Activity.Current?.Id ?? controller.HttpContext.TraceIdentifier;
        return problem;
    }
}
