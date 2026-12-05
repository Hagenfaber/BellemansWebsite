using Brickhouse.Domain;
using Brickhouse.Domain.Site;
using Brickhouse.Public.Api.Caching;
using Brickhouse.Public.Api.Controllers.Site.Models;
using JV.ResultUtilities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using Shared.Api.Mvc;

namespace Brickhouse.Public.Api.Controllers.Site;

/// <summary>The published site, as the website's server renders it.</summary>
[ApiController]
[Route("api")]
[Produces("application/json")]
[OutputCache(PolicyName = PublicCachePolicy.Name)]
public class SiteController(SiteContentService site) : ControllerBase
{
    [HttpGet("site/{languageCode}")]
    [EndpointSummary("Get the site chrome in a language.")]
    [EndpointDescription("Returns the published languages, the globals resolved for the language and the navigation. An unknown or unpublished language is a 404.")]
    [ProducesResponseType<SiteResponse>(200, Description = "The site.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "The language is unknown or not published.")]
    public async Task<ActionResult<SiteResponse>> GetSite(string languageCode, CancellationToken cancellationToken) =>
        SiteOrNotFound(this, await site.GetSiteAsync(languageCode, SiteMode.Published, cancellationToken), languageCode);

    [HttpGet("site/{languageCode}/feed")]
    [EndpointSummary("Get the posts feed of a language.")]
    [EndpointDescription("Returns the live posts of the language, newest first (at most 50), with the site's name and description, for the website's RSS feed. An unknown or unpublished language is a 404.")]
    [ProducesResponseType<FeedResponse>(200, Description = "The feed.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "The language is unknown or not published.")]
    public async Task<ActionResult<FeedResponse>> Feed(string languageCode, CancellationToken cancellationToken)
    {
        var feed = await site.GetFeedAsync(languageCode, cancellationToken);
        if (feed is null)
        {
            return this.ResultProblem(Result.Error(ValidationKeys.Language.NotFound, languageCode), StatusCodes.Status404NotFound);
        }

        return Ok(feed);
    }

    [HttpGet("routes/resolve")]
    [EndpointSummary("Resolve a site path.")]
    [EndpointDescription("Resolves a site-relative path to a published page in a language, or to a redirect (a prefix equal to the default language, or the redirect table). Anything else is a 404.")]
    [ProducesResponseType<RouteResolution>(200, Description = "A page or a redirect.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "No page or redirect at this path.")]
    public async Task<ActionResult<RouteResolution>> Resolve([FromQuery] string? path, CancellationToken cancellationToken) =>
        RouteOrNotFound(this, await site.ResolveAsync(path, SiteMode.Published, cancellationToken));

    [HttpGet("sitemap")]
    [EndpointSummary("Get the sitemap.")]
    [EndpointDescription("Lists every published page, then every published post, with its indexable paths per language.")]
    [ProducesResponseType<SitemapResponse>(200, Description = "The sitemap.")]
    public async Task<ActionResult<SitemapResponse>> Sitemap(CancellationToken cancellationToken) =>
        Ok(await site.GetSitemapAsync(cancellationToken));

    internal static ActionResult<SiteResponse> SiteOrNotFound(ControllerBase controller, SiteResponse? response, string languageCode)
    {
        if (response is null)
        {
            return controller.ResultProblem(Result.Error(ValidationKeys.Language.NotFound, languageCode), StatusCodes.Status404NotFound);
        }

        return controller.Ok(response);
    }

    internal static ActionResult<RouteResolution> RouteOrNotFound(ControllerBase controller, RouteResolution? resolution)
    {
        if (resolution is null)
        {
            return new ProblemDetailsResult(new ProblemDetails
            {
                Status = StatusCodes.Status404NotFound,
                Title = "Not Found",
                Type = "https://tools.ietf.org/html/rfc9110#section-15.5.5",
            });
        }

        // Returned as the declared base type, so the serializer writes the "kind" discriminator.
        return resolution;
    }
}
