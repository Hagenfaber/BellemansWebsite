using Brickhouse.Admin.Api.Authentication;
using Brickhouse.Admin.Api.Controllers.Languages.Models;
using Brickhouse.Domain;
using Brickhouse.Domain.Languages;
using JV.ResultUtilities;
using JV.ResultUtilities.Extensions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Api.Mvc;
using Shared.Domain;

namespace Brickhouse.Admin.Api.Controllers.Languages;

/// <summary>
/// The site's languages. Every signed-in editor can read them; only a content admin changes them.
/// </summary>
[ApiController]
[Authorize(Policy = AdminPolicies.ContentEditor)]
[Route("api/languages")]
[Produces("application/json")]
[ProducesResponseType(401, Description = "No access token was found or it has expired.")]
[ProducesResponseType(403, Description = "The user lacks the role this action needs.")]
public class LanguagesController(
    ILanguageRepository languageRepository,
    LanguageService languageService,
    LanguageStatisticsService statisticsService) : ControllerBase
{
    [HttpGet]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("List the languages.")]
    [EndpointDescription("Lists every language, published or not, the default first, with how many content entries each has a value for.")]
    [ProducesResponseType<List<AdminLanguageResponse>>(200, Description = "The languages.")]
    public async Task<ActionResult<List<AdminLanguageResponse>>> List(CancellationToken cancellationToken)
    {
        var languages = await languageRepository.ListNonTrackingAsync(cancellationToken);
        var statistics = await statisticsService.GetAsync(cancellationToken);
        return Ok(languages.Select(language => AdminLanguageResponse.Map(language, statistics)).ToList());
    }

    [HttpPost]
    [Authorize(Policy = AdminPolicies.ContentAdmin)]
    [EndpointSummary("Add a language.")]
    [EndpointDescription("Adds an unpublished language. Its content falls back to the default language until it is translated.")]
    [ProducesResponseType<AdminLanguageResponse>(201, Description = "Language added.")]
    [ProducesResponseType<ValidationProblemDetails>(400, Description = "Invalid code or name.")]
    [ProducesResponseType<ProblemDetails>(409, Description = "A language with this code already exists.")]
    public async Task<ActionResult<AdminLanguageResponse>> Create(
        [FromBody] CreateLanguageRequest request,
        CancellationToken cancellationToken)
    {
        var (result, language) = await languageService.CreateAsync(request.Code, request.Name, cancellationToken);
        if (result.HasError(ValidationKeys.Language.AlreadyExists))
        {
            return this.ResultProblem(result, StatusCodes.Status409Conflict);
        }

        result.ThrowIfFailure();
        return StatusCode(StatusCodes.Status201Created, await MapAsync(language, cancellationToken));
    }

    [HttpPut("{code}")]
    [Authorize(Policy = AdminPolicies.ContentAdmin)]
    [EndpointSummary("Rename or (un)publish a language.")]
    [EndpointDescription("Sets the language's name and whether the site is published in it. The default language cannot be unpublished.")]
    [ProducesResponseType<AdminLanguageResponse>(200, Description = "Language updated.")]
    [ProducesResponseType<ValidationProblemDetails>(400, Description = "Invalid name, or the default language would be unpublished.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "No language with this code.")]
    public async Task<ActionResult<AdminLanguageResponse>> Update(
        string code,
        [FromBody] UpdateLanguageRequest request,
        CancellationToken cancellationToken)
    {
        var result = await languageService.UpdateAsync(code, request.Name, request.IsPublished, cancellationToken);
        return await RespondAsync(result, cancellationToken);
    }

    [HttpPut("{code}/default")]
    [Authorize(Policy = AdminPolicies.ContentAdmin)]
    [EndpointSummary("Make a language the default.")]
    [EndpointDescription("Makes the language the default, which also publishes it. The previous default stays published but loses its default status.")]
    [ProducesResponseType<AdminLanguageResponse>(200, Description = "The new default language.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "No language with this code.")]
    public async Task<ActionResult<AdminLanguageResponse>> SetDefault(string code, CancellationToken cancellationToken)
    {
        var result = await languageService.SetDefaultAsync(code, cancellationToken);
        return await RespondAsync(result, cancellationToken);
    }

    [HttpDelete("{code}")]
    [Authorize(Policy = AdminPolicies.ContentAdmin)]
    [EndpointSummary("Delete a language.")]
    [EndpointDescription("Deletes the language and every translation in it. The default language cannot be deleted.")]
    [ProducesResponseType(204, Description = "Language deleted.")]
    [ProducesResponseType<ValidationProblemDetails>(400, Description = "The language is the default.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "No language with this code.")]
    public async Task<IActionResult> Delete(string code, CancellationToken cancellationToken)
    {
        var result = await languageService.DeleteAsync(code, cancellationToken);
        if (result.HasError(ValidationKeys.Language.NotFound))
        {
            return this.ResultProblem(result, StatusCodes.Status404NotFound);
        }

        result.ThrowIfFailure();
        return NoContent();
    }

    private async Task<ActionResult<AdminLanguageResponse>> RespondAsync(
        Result<Language> result, CancellationToken cancellationToken)
    {
        if (result.HasError(ValidationKeys.Language.NotFound))
        {
            return this.ResultProblem(result, StatusCodes.Status404NotFound);
        }

        result.ThrowIfFailure();
        return Ok(await MapAsync(result.Value, cancellationToken));
    }

    private async Task<AdminLanguageResponse> MapAsync(Language language, CancellationToken cancellationToken) =>
        AdminLanguageResponse.Map(language, await statisticsService.GetAsync(cancellationToken));
}
