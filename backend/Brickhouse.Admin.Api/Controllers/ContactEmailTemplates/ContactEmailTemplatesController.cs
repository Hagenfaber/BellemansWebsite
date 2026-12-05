using Brickhouse.Admin.Api.Authentication;
using Brickhouse.Admin.Api.Controllers.ContactEmailTemplates.Models;
using Brickhouse.Domain;
using Brickhouse.Domain.Contact;
using JV.ResultUtilities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Api.Mvc;
using Shared.Domain;

namespace Brickhouse.Admin.Api.Controllers.ContactEmailTemplates;

/// <summary>
/// The e-mails a contact request leads to: the notification to the site owner and the automatic reply
/// to the visitor, per language. Content admins only, like the messages.
/// </summary>
[ApiController]
[Authorize(Policy = AdminPolicies.ContentAdmin)]
[Route("api/contact-email-templates")]
[Produces("application/json")]
[ProducesResponseType(401, Description = "No access token was found or it has expired.")]
[ProducesResponseType(403, Description = "The user is not a content admin.")]
public class ContactEmailTemplatesController(ContactEmailTemplateService templates, TimeProvider time) : ControllerBase
{
    [HttpGet]
    [Authorize(Policy = AdminPolicies.ContentAdmin)]
    [EndpointSummary("Get the contact e-mail templates.")]
    [EndpointDescription("The notification (the built-in one while none is saved), one automatic reply per site language and the placeholders.")]
    [ProducesResponseType<ContactEmailTemplatesResponse>(200, Description = "The templates.")]
    public async Task<ActionResult<ContactEmailTemplatesResponse>> Get(CancellationToken cancellationToken) =>
        Ok(ContactEmailTemplatesResponse.Map(await templates.GetAsync(cancellationToken)));

    [HttpPut("notification")]
    [Authorize(Policy = AdminPolicies.ContentAdmin)]
    [EndpointSummary("Save the notification template.")]
    [EndpointDescription("Saves the e-mail the site owner receives for every contact request. Activity contactEmail.updated.")]
    [ProducesResponseType<ContactEmailTemplateResponse>(200, Description = "The saved template.")]
    [ProducesResponseType<ValidationProblemDetails>(400,
        Description = "contactEmail.subject.required|tooLong, contactEmail.html.required|tooLong or contactEmail.placeholder.unknown.")]
    public async Task<ActionResult<ContactEmailTemplateResponse>> SaveNotification(
        [FromBody] SaveNotificationTemplateRequest request, CancellationToken cancellationToken)
    {
        var result = await templates.SaveNotificationAsync(request.Subject, request.Html, User.EditAt(time), cancellationToken);
        result.ThrowIfFailed();
        return Ok(ContactEmailTemplateResponse.Map(result.Value));
    }

    [HttpDelete("notification")]
    [Authorize(Policy = AdminPolicies.ContentAdmin)]
    [EndpointSummary("Reset the notification template.")]
    [EndpointDescription("Deletes the saved notification, so the built-in one applies again. Activity contactEmail.reset.")]
    [ProducesResponseType(204, Description = "Reset.")]
    public async Task<IActionResult> ResetNotification(CancellationToken cancellationToken)
    {
        await templates.ResetNotificationAsync(User.EditAt(time), cancellationToken);
        return NoContent();
    }

    [HttpPut("auto-reply/{languageCode}")]
    [Authorize(Policy = AdminPolicies.ContentAdmin)]
    [EndpointSummary("Save an automatic reply template.")]
    [EndpointDescription(
        "Saves the automatic reply in one site language. Subject and HTML are required when enabled and validated whenever filled in. " +
        "Activity contactEmail.updated.")]
    [ProducesResponseType<ContactEmailTemplateResponse>(200, Description = "The saved template.")]
    [ProducesResponseType<ValidationProblemDetails>(400,
        Description = "contactEmail.subject.required|tooLong, contactEmail.html.required|tooLong or contactEmail.placeholder.unknown.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "Not a site language (contactEmail.language.unknown).")]
    public async Task<ActionResult<ContactEmailTemplateResponse>> SaveAutoReply(
        string languageCode, [FromBody] SaveAutoReplyTemplateRequest request, CancellationToken cancellationToken)
    {
        var result = await templates.SaveAutoReplyAsync(
            languageCode, request.Enabled, request.Subject, request.Html, User.EditAt(time), cancellationToken);
        if (result.HasError(ValidationKeys.ContactEmail.LanguageUnknown))
        {
            return this.ResultProblem(result, StatusCodes.Status404NotFound);
        }

        result.ThrowIfFailed();
        return Ok(ContactEmailTemplateResponse.Map(result.Value));
    }

    [HttpPost("preview")]
    [Authorize(Policy = AdminPolicies.ContentAdmin)]
    [EndpointSummary("Preview a contact e-mail.")]
    [EndpointDescription(
        "Renders the subject and HTML as given (not saved) with a sample message: Jan Peeters, jan.peeters@example.com, " +
        "0470 12 34 56, a two-line message, page /contact, language nl, now. Inline data images stay data URIs.")]
    [ProducesResponseType<ContactEmailPreviewResponse>(200, Description = "The rendered subject and HTML.")]
    [ProducesResponseType<ValidationProblemDetails>(400, Description = "An unknown placeholder (contactEmail.placeholder.unknown).")]
    public ActionResult<ContactEmailPreviewResponse> Preview([FromBody] PreviewContactEmailRequest request)
    {
        var result = templates.Preview(request.Subject, request.Html);
        result.ThrowIfFailed();
        return Ok(ContactEmailPreviewResponse.Map(result.Value));
    }

    [HttpPost("test")]
    [Authorize(Policy = AdminPolicies.ContentAdmin)]
    [EndpointSummary("Send a test e-mail.")]
    [EndpointDescription(
        "Sends the saved template rendered with the sample message to the configured recipients (never to a visitor), " +
        "now, and answers what the e-mail provider said. Activity contactEmail.tested.")]
    [ProducesResponseType<TestContactEmailResponse>(200, Description = "The provider's answer; success may be false.")]
    [ProducesResponseType<ValidationProblemDetails>(400, Description = "The automatic reply in this language is not saved (contactEmail.notSaved).")]
    public async Task<ActionResult<TestContactEmailResponse>> SendTest(
        [FromBody] TestContactEmailRequest request, CancellationToken cancellationToken)
    {
        var result = await templates.SendTestAsync(request.Kind, request.LanguageCode, User.EditAt(time), cancellationToken);
        result.ThrowIfFailed();
        return Ok(TestContactEmailResponse.Map(result.Value));
    }
}
