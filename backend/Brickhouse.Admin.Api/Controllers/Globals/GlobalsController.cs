using Brickhouse.Admin.Api.Authentication;
using Brickhouse.Admin.Api.Controllers.Globals.Models;
using Brickhouse.Admin.Api.Controllers.Pages;
using Brickhouse.Admin.Api.Controllers.Shared;
using Brickhouse.Admin.Api.Problems;
using Brickhouse.Domain;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Globals;
using JV.ResultUtilities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Api.Mvc;

namespace Brickhouse.Admin.Api.Controllers.Globals;

/// <summary>The site-wide values, with the same draft, publish and version mechanics as a page.</summary>
[ApiController]
[Authorize(Policy = AdminPolicies.ContentEditor)]
[Route("api/globals")]
[Produces("application/json")]
[ProducesResponseType(401, Description = "No access token was found or it has expired.")]
[ProducesResponseType(403, Description = "The user holds neither content role.")]
public class GlobalsController(IGlobalsRepository repository, GlobalsService globals, TimeProvider time) : ControllerBase
{
    [HttpGet]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Get the globals.")]
    [EndpointDescription("Returns the draft and published site-wide values, the revision and the draft's issues.")]
    [ProducesResponseType<GlobalsDetailResponse>(200, Description = "The globals.")]
    public async Task<ActionResult<GlobalsDetailResponse>> Get(CancellationToken cancellationToken) =>
        Ok(GlobalsDetailResponse.Map(await globals.GetAsync(User.EditAt(time), cancellationToken)));

    [HttpPut("draft")]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Save the globals' draft.")]
    [EndpointDescription("Replaces the draft. Incomplete content is accepted with warnings; structural errors are refused with 400; a stale revision with 409.")]
    [ProducesResponseType<SaveDraftResponse>(200, Description = "The draft was saved.")]
    [ProducesResponseType<IssuesProblemDetails>(400, Description = "The document has structural errors.")]
    [ProducesResponseType<ProblemDetails>(409, Description = "The draft changed since this revision.")]
    public async Task<ActionResult<SaveDraftResponse>> SaveDraft(
        [FromBody] SaveDraftRequest<GlobalsDocument> request, CancellationToken cancellationToken)
    {
        var result = await globals.SaveDraftAsync(request.Revision, request.Document, User.EditAt(time), cancellationToken);
        var failure = PageResults.FailureOf(this, result);
        if (failure is not null)
        {
            return failure;
        }

        if (!result.Value.Applied)
        {
            return this.IssuesProblem(result.Value.Issues);
        }

        return Ok(SaveDraftResponse.Map(result.Value.Globals, result.Value.Issues));
    }

    [HttpPost("publish")]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Publish the globals.")]
    [EndpointDescription("Publishes the draft as a new version; every required field needs a value in the default language.")]
    [ProducesResponseType<GlobalsDetailResponse>(200, Description = "The published globals.")]
    [ProducesResponseType<IssuesProblemDetails>(400, Description = "The draft cannot be published yet.")]
    public async Task<ActionResult<GlobalsDetailResponse>> Publish(CancellationToken cancellationToken)
    {
        var change = await globals.PublishAsync(User.EditAt(time), cancellationToken);
        if (!change.Applied)
        {
            return this.IssuesProblem(change.Issues);
        }

        return Ok(GlobalsDetailResponse.Map(change));
    }

    [HttpPost("discard")]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Discard the globals' draft.")]
    [EndpointDescription("Replaces the draft with the published values.")]
    [ProducesResponseType<GlobalsDetailResponse>(200, Description = "The globals with the draft reset.")]
    [ProducesResponseType<ValidationProblemDetails>(400, Description = "The globals were never published.")]
    public async Task<ActionResult<GlobalsDetailResponse>> Discard(CancellationToken cancellationToken) =>
        Respond(await globals.DiscardAsync(User.EditAt(time), cancellationToken));

    [HttpGet("versions")]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("List the globals' versions.")]
    [EndpointDescription("Lists every published version of the globals, newest first.")]
    [ProducesResponseType<List<VersionSummaryResponse>>(200, Description = "The versions.")]
    public async Task<ActionResult<List<VersionSummaryResponse>>> ListVersions(CancellationToken cancellationToken)
    {
        var versions = await repository.ListVersionsNonTrackingAsync(cancellationToken);
        return Ok(versions.Select(VersionSummaryResponse.Map).ToList());
    }

    [HttpGet("versions/{number:int}")]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Get a globals version.")]
    [EndpointDescription("Returns the globals as they were published in this version.")]
    [ProducesResponseType<VersionDetailResponse<GlobalsDocument>>(200, Description = "The version.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "No such version.")]
    public async Task<ActionResult<VersionDetailResponse<GlobalsDocument>>> GetVersion(int number, CancellationToken cancellationToken)
    {
        var version = await repository.GetVersionNonTrackingAsync(number, cancellationToken);
        if (version is null)
        {
            return this.ResultProblem(Result.Error(ValidationKeys.Publishing.VersionNotFound, number), StatusCodes.Status404NotFound);
        }

        return Ok(new VersionDetailResponse<GlobalsDocument>
        {
            Number = version.Number,
            PublishedAt = version.PublishedAt,
            PublishedBy = version.PublishedBy,
            Document = version.Document,
        });
    }

    [HttpPost("versions/{number:int}/restore")]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Restore a globals version.")]
    [EndpointDescription("Copies the version into the draft; publishing it is a separate step.")]
    [ProducesResponseType<GlobalsDetailResponse>(200, Description = "The globals with the restored draft.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "No such version.")]
    public async Task<ActionResult<GlobalsDetailResponse>> RestoreVersion(int number, CancellationToken cancellationToken) =>
        Respond(await globals.RestoreVersionAsync(number, User.EditAt(time), cancellationToken));

    private ActionResult<GlobalsDetailResponse> Respond(Result<GlobalsChange> result)
    {
        var failure = PageResults.FailureOf(this, result);
        if (failure is not null)
        {
            return failure;
        }

        return Ok(GlobalsDetailResponse.Map(result.Value));
    }
}
