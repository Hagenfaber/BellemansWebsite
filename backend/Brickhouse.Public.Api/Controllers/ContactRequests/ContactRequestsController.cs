using Brickhouse.Domain.Contact;
using Brickhouse.Public.Api.ContactRequests;
using Brickhouse.Public.Api.Controllers.ContactRequests.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Shared.Domain;

namespace Brickhouse.Public.Api.Controllers.ContactRequests;

/// <summary>
/// The contact form intake, the only thing the Public API writes. The website's server posts here with
/// the visitor's address in <c>X-Forwarded-For</c>; the Admin API emails the stored request afterwards.
/// </summary>
[ApiController]
[Route("api/contact-requests")]
[Produces("application/json")]
[NoStore]
public class ContactRequestsController(ContactRequestService contactRequests, ILogger<ContactRequestsController> logger)
    : ControllerBase
{
    [HttpPost]
    [EnableRateLimiting(ContactRateLimiting.PolicyName)]
    [EndpointSummary("Submit a contact request.")]
    [EndpointDescription(
        "Stores the contact form as a pending request and answers 202; the site owner is emailed shortly after, " +
        "with retries, and the visitor gets an automatic reply when one is enabled in their language. " +
        "Rate-limited per visitor; never cached.")]
    [ProducesResponseType<ContactRequestAccepted>(202, Description = "Stored; it is delivered shortly.")]
    [ProducesResponseType<ValidationProblemDetails>(400,
        Description = "Invalid fields; validationKeys holds contact.<field>.<required|invalid|tooLong> keys.")]
    [ProducesResponseType<ProblemDetails>(429, Description = "Too many contact requests from this visitor; see Retry-After.")]
    [ProducesResponseType<ProblemDetails>(503, Description = "The database is unavailable; nothing was stored.")]
    public async Task<ActionResult<ContactRequestAccepted>> Submit(
        [FromBody] ContactRequestBody body, CancellationToken cancellationToken)
    {
        if (body.HasHoneypotValue())
        {
            logger.LogInformation("A contact request was dropped: its honeypot field was filled in.");
            return Accepted(new ContactRequestAccepted { Id = Guid.CreateVersion7() });
        }

        var (result, request) = await contactRequests.SubmitAsync(body.ToSubmission(), cancellationToken);
        result.ThrowIfFailed();
        return Accepted(new ContactRequestAccepted { Id = request.Id });
    }
}
