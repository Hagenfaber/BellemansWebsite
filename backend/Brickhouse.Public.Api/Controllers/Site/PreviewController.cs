using Brickhouse.Domain.Site;
using Brickhouse.Public.Api.Controllers.Site.Models;
using Brickhouse.Public.Api.Preview;
using Microsoft.AspNetCore.Mvc;

namespace Brickhouse.Public.Api.Controllers.Site;

/// <summary>
/// The draft site for the admin's live preview: the same shapes as the published endpoints, built from
/// draft documents (unpublished pages and languages included), redirects not applied. Never cached.
/// </summary>
[ApiController]
[Route("api/preview")]
[Produces("application/json")]
[PreviewTokenRequired]
[ProducesResponseType<ProblemDetails>(401, Description = "The X-Preview-Token header is missing, invalid or expired.")]
public class PreviewController(SiteContentService site) : ControllerBase
{
    [HttpGet("site/{languageCode}")]
    [EndpointSummary("Get the draft site chrome in a language.")]
    [EndpointDescription("As GET /api/site/{languageCode}, from the draft globals and pages, for every language.")]
    [ProducesResponseType<SiteResponse>(200, Description = "The draft site.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "The language is unknown.")]
    public async Task<ActionResult<SiteResponse>> GetSite(
        string languageCode,
        [FromHeader(Name = PreviewTokenRequiredAttribute.HeaderName)] string? previewToken,
        CancellationToken cancellationToken) =>
        SiteController.SiteOrNotFound(this, await site.GetSiteAsync(languageCode, SiteMode.Preview, cancellationToken), languageCode);

    [HttpGet("routes/resolve")]
    [EndpointSummary("Resolve a site path in the draft site.")]
    [EndpointDescription("As GET /api/routes/resolve, from the draft documents; unpublished pages are included and redirects are not applied.")]
    [ProducesResponseType<RouteResolution>(200, Description = "A page or a redirect.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "No page at this path.")]
    public async Task<ActionResult<RouteResolution>> Resolve(
        [FromQuery] string? path,
        [FromHeader(Name = PreviewTokenRequiredAttribute.HeaderName)] string? previewToken,
        CancellationToken cancellationToken) =>
        SiteController.RouteOrNotFound(this, await site.ResolveAsync(path, SiteMode.Preview, cancellationToken));
}
