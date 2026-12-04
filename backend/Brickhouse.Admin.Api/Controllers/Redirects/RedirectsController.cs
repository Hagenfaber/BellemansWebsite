using Brickhouse.Admin.Api.Authentication;
using Brickhouse.Admin.Api.Controllers.Redirects.Models;
using Brickhouse.Domain;
using Brickhouse.Domain.Redirects;
using JV.ResultUtilities;
using JV.ResultUtilities.Extensions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Api.Mvc;
using Shared.Domain;

namespace Brickhouse.Admin.Api.Controllers.Redirects;

/// <summary>The redirect manager (content admins): automatic redirects from slug changes and manual ones.</summary>
[ApiController]
[Authorize(Policy = AdminPolicies.ContentAdmin)]
[Route("api/redirects")]
[Produces("application/json")]
[ProducesResponseType(401, Description = "No access token was found or it has expired.")]
[ProducesResponseType(403, Description = "The user is not a content admin.")]
public class RedirectsController(IRedirectRepository repository, RedirectService redirects, TimeProvider time) : ControllerBase
{
    [HttpGet]
    [Authorize(Policy = AdminPolicies.ContentAdmin)]
    [EndpointSummary("List the redirects.")]
    [EndpointDescription("Lists every redirect by old path, with its hit count.")]
    [ProducesResponseType<List<RedirectResponse>>(200, Description = "The redirects.")]
    public async Task<ActionResult<List<RedirectResponse>>> List(CancellationToken cancellationToken)
    {
        var all = await repository.ListNonTrackingAsync(cancellationToken);
        return Ok(all.Select(RedirectResponse.Map).ToList());
    }

    [HttpPost]
    [Authorize(Policy = AdminPolicies.ContentAdmin)]
    [EndpointSummary("Add a redirect.")]
    [EndpointDescription("Adds a redirect. The old path may not be a live page or already be redirected; it may not loop.")]
    [ProducesResponseType<RedirectResponse>(201, Description = "The redirect.")]
    [ProducesResponseType<ValidationProblemDetails>(400, Description = "Invalid paths or status, a live page path, or a loop.")]
    [ProducesResponseType<ProblemDetails>(409, Description = "The old path is already redirected.")]
    public async Task<ActionResult<RedirectResponse>> Create([FromBody] RedirectRequest request, CancellationToken cancellationToken)
    {
        var result = await redirects.CreateAsync(request.ToRule(), User.EditAt(time), cancellationToken);
        var failure = FailureOf(result);
        if (failure is not null)
        {
            return failure;
        }

        return StatusCode(StatusCodes.Status201Created, RedirectResponse.Map(result.Value));
    }

    [HttpPut("{id:guid}")]
    [Authorize(Policy = AdminPolicies.ContentAdmin)]
    [EndpointSummary("Change a redirect.")]
    [EndpointDescription("Changes the paths and status; an automatic redirect becomes a manual one.")]
    [ProducesResponseType<RedirectResponse>(200, Description = "The redirect.")]
    [ProducesResponseType<ValidationProblemDetails>(400, Description = "Invalid paths or status, a live page path, or a loop.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "No redirect with this id.")]
    [ProducesResponseType<ProblemDetails>(409, Description = "The old path is already redirected.")]
    public async Task<ActionResult<RedirectResponse>> Update(
        Guid id, [FromBody] RedirectRequest request, CancellationToken cancellationToken)
    {
        var result = await redirects.UpdateAsync(id, request.ToRule(), User.EditAt(time), cancellationToken);
        var failure = FailureOf(result);
        if (failure is not null)
        {
            return failure;
        }

        return Ok(RedirectResponse.Map(result.Value));
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Policy = AdminPolicies.ContentAdmin)]
    [EndpointSummary("Delete a redirect.")]
    [EndpointDescription("Deletes the redirect; the old path answers 404 again.")]
    [ProducesResponseType(204, Description = "Redirect deleted.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "No redirect with this id.")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var result = await redirects.DeleteAsync(id, User.EditAt(time), cancellationToken);
        return FailureOf(result) ?? NoContent();
    }

    private ActionResult? FailureOf(ResultType result)
    {
        if (result.HasError(ValidationKeys.Redirect.NotFound))
        {
            return this.ResultProblem(result, StatusCodes.Status404NotFound);
        }

        if (result.HasError(ValidationKeys.Redirect.AlreadyExists))
        {
            return this.ResultProblem(result, StatusCodes.Status409Conflict);
        }

        result.ThrowIfFailed();
        return null;
    }
}
