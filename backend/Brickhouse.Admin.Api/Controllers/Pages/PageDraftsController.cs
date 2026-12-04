using Brickhouse.Admin.Api.Authentication;
using Brickhouse.Admin.Api.Controllers.Pages.Models;
using Brickhouse.Admin.Api.Controllers.Shared;
using Brickhouse.Admin.Api.Problems;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Pages;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Brickhouse.Admin.Api.Controllers.Pages;

/// <summary>A page's draft: saving (autosave), publishing, discarding and scheduling.</summary>
[ApiController]
[Authorize(Policy = AdminPolicies.ContentEditor)]
[Route("api/pages/{id:guid}")]
[Produces("application/json")]
[ProducesResponseType(401, Description = "No access token was found or it has expired.")]
[ProducesResponseType(403, Description = "The user holds neither content role.")]
[ProducesResponseType<ProblemDetails>(404, Description = "No page with this id.")]
public class PageDraftsController(
    PageEditingService editing, PagePublishingService publishing, TimeProvider time) : ControllerBase
{
    [HttpPut("draft")]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Save a page's draft.")]
    [EndpointDescription("Replaces the draft. Incomplete content is accepted with warnings; structural errors are refused with 400. A stale revision is refused with 409.")]
    [ProducesResponseType<SaveDraftResponse>(200, Description = "The draft was saved.")]
    [ProducesResponseType<IssuesProblemDetails>(400, Description = "The document has structural errors.")]
    [ProducesResponseType<ProblemDetails>(409, Description = "The draft changed since this revision.")]
    public async Task<ActionResult<SaveDraftResponse>> SaveDraft(
        Guid id, [FromBody] SaveDraftRequest<PageDocument> request, CancellationToken cancellationToken)
    {
        var result = await editing.SaveDraftAsync(id, request.Revision, request.Document, User.EditAt(time), cancellationToken);
        var failure = PageResults.FailureOf(this, result);
        if (failure is not null)
        {
            return failure;
        }

        if (!result.Value.Applied)
        {
            return this.IssuesProblem(result.Value.Issues);
        }

        return Ok(SaveDraftResponse.Map(result.Value.Page, result.Value.Issues));
    }

    [HttpPost("publish")]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Publish a page.")]
    [EndpointDescription("Publishes the draft as a new version. Requires every required field in the default language and unique addresses; a changed address gets a permanent redirect from the old one.")]
    [ProducesResponseType<PageDetailResponse>(200, Description = "The published page.")]
    [ProducesResponseType<IssuesProblemDetails>(400, Description = "The draft cannot be published yet.")]
    public async Task<ActionResult<PageDetailResponse>> Publish(Guid id, CancellationToken cancellationToken) =>
        this.PageResponse(await publishing.PublishAsync(id, User.EditAt(time), cancellationToken));

    [HttpPost("discard")]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Discard a page's draft.")]
    [EndpointDescription("Replaces the draft with the published document.")]
    [ProducesResponseType<PageDetailResponse>(200, Description = "The page with its draft reset.")]
    [ProducesResponseType<ValidationProblemDetails>(400, Description = "The page was never published.")]
    public async Task<ActionResult<PageDetailResponse>> Discard(Guid id, CancellationToken cancellationToken) =>
        this.PageResponse(await editing.DiscardAsync(id, User.EditAt(time), cancellationToken));

    [HttpPut("schedule")]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Schedule a page's publication.")]
    [EndpointDescription("Publishes the draft as it is at that moment, checked every minute; null cancels the schedule. The issues tell whether it could be published now.")]
    [ProducesResponseType<PageDetailResponse>(200, Description = "The page with its schedule.")]
    [ProducesResponseType<ValidationProblemDetails>(400, Description = "The moment is not in the future.")]
    public async Task<ActionResult<PageDetailResponse>> Schedule(
        Guid id, [FromBody] ScheduleRequest request, CancellationToken cancellationToken) =>
        this.PageResponse(await publishing.ScheduleAsync(id, request.PublishAt, User.EditAt(time), cancellationToken));
}
