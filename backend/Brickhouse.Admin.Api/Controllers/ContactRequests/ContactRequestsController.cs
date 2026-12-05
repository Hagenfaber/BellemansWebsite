using Brickhouse.Admin.Api.Authentication;
using Brickhouse.Admin.Api.Controllers.ContactRequests.Models;
using Brickhouse.Domain;
using Brickhouse.Domain.Contact;
using Brickhouse.Infrastructure.Contact;
using JV.ResultUtilities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using Shared.Api.Mvc;
using Shared.Domain;

namespace Brickhouse.Admin.Api.Controllers.ContactRequests;

/// <summary>
/// The messages visitors sent through the contact form, with every delivery attempt. Content admins
/// only: the messages hold personal data.
/// </summary>
[ApiController]
[Authorize(Policy = AdminPolicies.ContentAdmin)]
[Route("api/contact-requests")]
[Produces("application/json")]
[ProducesResponseType(401, Description = "No access token was found or it has expired.")]
[ProducesResponseType(403, Description = "The user is not a content admin.")]
public class ContactRequestsController(
    ContactRequestService contactRequests, IOptions<ContactRequestsOptions> options, TimeProvider time) : ControllerBase
{
    [HttpGet]
    [Authorize(Policy = AdminPolicies.ContentAdmin)]
    [EndpointSummary("List contact requests.")]
    [EndpointDescription("Lists contact requests newest first, optionally of one notification status; take is 50 by default and at most 200.")]
    [ProducesResponseType<ContactRequestPage>(200, Description = "A page of requests and the total.")]
    public async Task<ActionResult<ContactRequestPage>> List(
        [FromQuery] ContactRequestStatus? status,
        [FromQuery] int skip = 0,
        [FromQuery] int take = ContactRequestService.DefaultPageSize,
        CancellationToken cancellationToken = default)
    {
        var list = await contactRequests.ListAsync(status, skip, take, cancellationToken);
        return Ok(ContactRequestPage.Map(list));
    }

    [HttpGet("summary")]
    [Authorize(Policy = AdminPolicies.ContentAdmin)]
    [EndpointSummary("Count pending and failed contact requests.")]
    [EndpointDescription("The counts behind the dashboard alert (shown when failed is above 0) and the retention period.")]
    [ProducesResponseType<ContactRequestsSummary>(200, Description = "The counts.")]
    public async Task<ActionResult<ContactRequestsSummary>> Summary(CancellationToken cancellationToken)
    {
        var counts = await contactRequests.CountAsync(cancellationToken);
        return Ok(ContactRequestsSummary.Map(counts, options.Value.RetentionDays));
    }

    [HttpGet("{id:guid}")]
    [Authorize(Policy = AdminPolicies.ContentAdmin)]
    [EndpointSummary("Get a contact request.")]
    [EndpointDescription("The request with its message, contact details and every delivery attempt, oldest first.")]
    [ProducesResponseType<ContactRequestDetail>(200, Description = "The request.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "No contact request with this id.")]
    public async Task<ActionResult<ContactRequestDetail>> Get(Guid id, CancellationToken cancellationToken)
    {
        var result = await contactRequests.GetAsync(id, cancellationToken);
        var failure = FailureOf(result);
        if (failure is not null)
        {
            return failure;
        }

        return Ok(ContactRequestDetail.Map(result.Value));
    }

    [HttpPost("{id:guid}/retry")]
    [Authorize(Policy = AdminPolicies.ContentAdmin)]
    [EndpointSummary("Send the failed e-mails of a contact request again.")]
    [EndpointDescription("Queues every failed e-mail of the request (notification, automatic reply) again, due now, with a fresh retry schedule.")]
    [ProducesResponseType(204, Description = "Queued.")]
    [ProducesResponseType<ValidationProblemDetails>(400, Description = "Neither e-mail has failed (contact.retryNotAllowed).")]
    [ProducesResponseType<ProblemDetails>(404, Description = "No contact request with this id.")]
    public async Task<IActionResult> Retry(Guid id, CancellationToken cancellationToken)
    {
        var result = await contactRequests.RetryAsync(id, User.EditAt(time), cancellationToken);
        return FailureOf(result) ?? NoContent();
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Policy = AdminPolicies.ContentAdmin)]
    [EndpointSummary("Delete a contact request.")]
    [EndpointDescription("Deletes the request and its delivery attempts.")]
    [ProducesResponseType(204, Description = "Deleted.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "No contact request with this id.")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var result = await contactRequests.DeleteAsync(id, User.EditAt(time), cancellationToken);
        return FailureOf(result) ?? NoContent();
    }

    private ActionResult? FailureOf(ResultType result)
    {
        if (result.HasError(ValidationKeys.Contact.NotFound))
        {
            return this.ResultProblem(result, StatusCodes.Status404NotFound);
        }

        result.ThrowIfFailed();
        return null;
    }
}
