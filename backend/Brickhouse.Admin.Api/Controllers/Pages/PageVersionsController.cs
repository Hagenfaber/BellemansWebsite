using Brickhouse.Admin.Api.Authentication;
using Brickhouse.Admin.Api.Controllers.Pages.Models;
using Brickhouse.Admin.Api.Controllers.Shared;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Pages;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Api.Mvc;

namespace Brickhouse.Admin.Api.Controllers.Pages;

/// <summary>A page's published versions: each publication is an immutable snapshot that can be restored into the draft.</summary>
[ApiController]
[Authorize(Policy = AdminPolicies.ContentEditor)]
[Route("api/pages/{id:guid}/versions")]
[Produces("application/json")]
[ProducesResponseType(401, Description = "No access token was found or it has expired.")]
[ProducesResponseType(403, Description = "The user holds neither content role.")]
public class PageVersionsController(
    IPageRepository pageRepository, PageEditingService editing, TimeProvider time) : ControllerBase
{
    [HttpGet]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("List a page's versions.")]
    [EndpointDescription("Lists every published version, newest first.")]
    [ProducesResponseType<List<VersionSummaryResponse>>(200, Description = "The versions.")]
    public async Task<ActionResult<List<VersionSummaryResponse>>> List(Guid id, CancellationToken cancellationToken)
    {
        var versions = await pageRepository.ListVersionsNonTrackingAsync(id, cancellationToken);
        return Ok(versions.Select(VersionSummaryResponse.Map).ToList());
    }

    [HttpGet("{number:int}")]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Get a page version.")]
    [EndpointDescription("Returns the document as it was published in this version.")]
    [ProducesResponseType<VersionDetailResponse<PageDocument>>(200, Description = "The version.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "No such version.")]
    public async Task<ActionResult<VersionDetailResponse<PageDocument>>> Get(Guid id, int number, CancellationToken cancellationToken)
    {
        var version = await pageRepository.GetVersionNonTrackingAsync(id, number, cancellationToken);
        if (version is null)
        {
            return this.ResultProblem(JV.ResultUtilities.Result.Error(Domain.ValidationKeys.Publishing.VersionNotFound, number), StatusCodes.Status404NotFound);
        }

        return Ok(new VersionDetailResponse<PageDocument>
        {
            Number = version.Number,
            PublishedAt = version.PublishedAt,
            PublishedBy = version.PublishedBy,
            Document = version.Document,
        });
    }

    [HttpPost("{number:int}/restore")]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Restore a page version.")]
    [EndpointDescription("Copies the version into the draft; publishing it is a separate step.")]
    [ProducesResponseType<PageDetailResponse>(200, Description = "The page with the restored draft.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "No such page or version.")]
    public async Task<ActionResult<PageDetailResponse>> Restore(Guid id, int number, CancellationToken cancellationToken) =>
        this.PageResponse(await editing.RestoreVersionAsync(id, number, User.EditAt(time), cancellationToken));
}
