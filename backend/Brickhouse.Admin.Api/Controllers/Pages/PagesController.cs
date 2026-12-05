using Brickhouse.Admin.Api.Authentication;
using Brickhouse.Admin.Api.Controllers.Pages.Models;
using Brickhouse.Admin.Api.Problems;
using Brickhouse.Domain;
using Brickhouse.Domain.Pages;
using JV.ResultUtilities;
using JV.ResultUtilities.Extensions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Api.Mvc;
using Shared.Domain;

namespace Brickhouse.Admin.Api.Controllers.Pages;

/// <summary>The pages of the site: overview, creating, duplicating, deleting and ordering.</summary>
[ApiController]
[Authorize(Policy = AdminPolicies.ContentEditor)]
[Route("api/pages")]
[Produces("application/json")]
[ProducesResponseType(401, Description = "No access token was found or it has expired.")]
[ProducesResponseType(403, Description = "The user lacks the role this action needs.")]
public class PagesController(
    IPageRepository pageRepository,
    PageEditingService editing,
    PageStructureService structure,
    TimeProvider time) : ControllerBase
{
    [HttpGet]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("List the pages.")]
    [EndpointDescription("Lists every page in order, then the posts, with its kind, a post's blog page and date, its draft's address per language, its publication status and schedule.")]
    [ProducesResponseType<List<PageSummaryResponse>>(200, Description = "The pages.")]
    public async Task<ActionResult<List<PageSummaryResponse>>> List(CancellationToken cancellationToken)
    {
        var pages = await pageRepository.ListNonTrackingAsync(cancellationToken);
        var ordered = pages.OrderBy(page => page.IsPost).ThenByDescending(page => page.Draft.Post?.Date);
        return Ok(ordered.Select(PageSummaryResponse.Map).ToList());
    }

    [HttpPost]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Create a page or a post.")]
    [EndpointDescription("Creates a blank, unpublished page with the title and address in the default language. A post (kind post) belongs to the blog page parentId and is dated today unless a date is given.")]
    [ProducesResponseType<PageDetailResponse>(201, Description = "The new page.")]
    [ProducesResponseType<IssuesProblemDetails>(400, Description = "The title, address or blog page is invalid.")]
    public async Task<ActionResult<PageDetailResponse>> Create(
        [FromBody] CreatePageRequest request, CancellationToken cancellationToken)
    {
        var result = await editing.CreateAsync(request.ToNewPage(), User.EditAt(time), cancellationToken);
        return CreatedPage(result);
    }

    [HttpGet("{id:guid}")]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Get a page.")]
    [EndpointDescription("Returns the page's draft and published documents, its revision and the draft's issues.")]
    [ProducesResponseType<PageDetailResponse>(200, Description = "The page.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "No page with this id.")]
    public async Task<ActionResult<PageDetailResponse>> Get(Guid id, CancellationToken cancellationToken) =>
        this.PageResponse(await editing.GetAsync(id, cancellationToken));

    [HttpPost("{id:guid}/duplicate")]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Duplicate a page.")]
    [EndpointDescription("Copies the page's draft into a new, unpublished page with new section ids and free addresses.")]
    [ProducesResponseType<PageDetailResponse>(201, Description = "The copy.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "No page with this id.")]
    public async Task<ActionResult<PageDetailResponse>> Duplicate(Guid id, CancellationToken cancellationToken)
    {
        var result = await editing.DuplicateAsync(id, User.EditAt(time), cancellationToken);
        return CreatedPage(result);
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Policy = AdminPolicies.ContentAdmin)]
    [EndpointSummary("Delete a page.")]
    [EndpointDescription("Deletes the page, its versions and routes (never the home page, nor a blog page that still has posts). With redirectToPageId, every live address of the page redirects permanently to that page.")]
    [ProducesResponseType(204, Description = "Page deleted.")]
    [ProducesResponseType<ValidationProblemDetails>(400, Description = "The home page, a blog page with posts, or an invalid redirect target.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "No page with this id.")]
    public async Task<IActionResult> Delete(
        Guid id, [FromQuery] Guid? redirectToPageId, CancellationToken cancellationToken)
    {
        var result = await structure.DeleteAsync(id, redirectToPageId, User.EditAt(time), cancellationToken);
        if (result.HasError(ValidationKeys.Page.NotFound))
        {
            return this.ResultProblem(result, StatusCodes.Status404NotFound);
        }

        result.ThrowIfFailure();
        return NoContent();
    }

    [HttpPut("order")]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Reorder the pages.")]
    [EndpointDescription("Puts the pages in the given order, which is also the order of the navigation. Posts are not in the page order.")]
    [ProducesResponseType(204, Description = "Pages reordered.")]
    [ProducesResponseType<ValidationProblemDetails>(400, Description = "The list does not name every page (and no post) exactly once.")]
    public async Task<IActionResult> Reorder([FromBody] PageOrderRequest request, CancellationToken cancellationToken)
    {
        var result = await structure.ReorderAsync(request.PageIds, User.EditAt(time), cancellationToken);
        result.ThrowIfFailure();
        return NoContent();
    }

    private ActionResult<PageDetailResponse> CreatedPage(Result<PageChange> result)
    {
        if (result.HasError(ValidationKeys.Page.NotFound))
        {
            return this.ResultProblem(result, StatusCodes.Status404NotFound);
        }

        result.ThrowIfFailure();
        if (!result.Value.Applied)
        {
            return this.IssuesProblem(result.Value.Issues);
        }

        return StatusCode(StatusCodes.Status201Created, PageDetailResponse.Map(result.Value));
    }
}
