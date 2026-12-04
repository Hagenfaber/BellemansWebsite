using Brickhouse.Domain.Languages;
using Brickhouse.Public.Api.Caching;
using Brickhouse.Public.Api.Controllers.Languages.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;

namespace Brickhouse.Public.Api.Controllers.Languages;

[ApiController]
[Route("api/languages")]
[Produces("application/json")]
[OutputCache(PolicyName = PublicCachePolicy.Name)]
public class LanguagesController(ILanguageRepository languages) : ControllerBase
{
    [HttpGet]
    [EndpointSummary("List the published languages.")]
    [EndpointDescription("Lists the languages the site is published in: the default language first, then the others by name.")]
    [ProducesResponseType<List<LanguageResponse>>(200, Description = "The published languages.")]
    public async Task<ActionResult<List<LanguageResponse>>> List(CancellationToken cancellationToken)
    {
        var published = await languages.ListPublishedNonTrackingAsync(cancellationToken);
        return Ok(published.Select(LanguageResponse.Map).ToList());
    }
}
