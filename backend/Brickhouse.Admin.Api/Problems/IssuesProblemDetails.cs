using System.ComponentModel;
using Brickhouse.Admin.Api.Controllers.Media.Models;
using Brickhouse.Domain.Documents;
using Microsoft.AspNetCore.Mvc;

namespace Brickhouse.Admin.Api.Problems;

/// <summary>A 400 for a document that cannot be saved or published, with every issue found.</summary>
public sealed class IssuesProblemDetails : ProblemDetails
{
    [Description("Every issue: errors block the change, warnings do not.")]
    public required IReadOnlyList<Issue> Issues { get; init; }
}

/// <summary>A 409 for a media file that is still used, with where.</summary>
public sealed class MediaInUseProblemDetails : ProblemDetails
{
    [Description("Where the file is still used.")]
    public required IReadOnlyList<MediaUsageResponse> Usages { get; init; }
}
