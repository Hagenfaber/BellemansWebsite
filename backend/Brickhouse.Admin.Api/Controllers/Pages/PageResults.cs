using Brickhouse.Admin.Api.Controllers.Pages.Models;
using Brickhouse.Admin.Api.Problems;
using Brickhouse.Domain;
using Brickhouse.Domain.Pages;
using JV.ResultUtilities;
using JV.ResultUtilities.Extensions;
using Microsoft.AspNetCore.Mvc;
using Shared.Api.Mvc;
using Shared.Domain;

namespace Brickhouse.Admin.Api.Controllers.Pages;

/// <summary>How a page operation's result becomes a response: 404, 409 for a stale revision, 400 with issues, or 200.</summary>
public static class PageResults
{
    public static ActionResult<PageDetailResponse> PageResponse(this ControllerBase controller, Result<PageChange> result)
    {
        var failure = FailureOf(controller, result);
        if (failure is not null)
        {
            return failure;
        }

        if (!result.Value.Applied)
        {
            return controller.IssuesProblem(result.Value.Issues);
        }

        return controller.Ok(PageDetailResponse.Map(result.Value));
    }

    /// <summary>The response for a failed result, or null when it succeeded.</summary>
    public static ActionResult? FailureOf(ControllerBase controller, ResultType result)
    {
        if (result.HasError(ValidationKeys.Page.NotFound) || result.HasError(ValidationKeys.Publishing.VersionNotFound))
        {
            return controller.ResultProblem(result, StatusCodes.Status404NotFound);
        }

        if (result.HasError(ValidationKeys.Publishing.StaleRevision))
        {
            return controller.ResultProblem(result, StatusCodes.Status409Conflict);
        }

        result.ThrowIfFailed();
        return null;
    }
}
