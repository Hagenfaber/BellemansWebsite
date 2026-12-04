using Brickhouse.Admin.Api.Authentication;
using Brickhouse.Admin.Api.Controllers.Tools.Models;
using Brickhouse.Domain;
using Brickhouse.Domain.Languages;
using Brickhouse.Domain.Site;
using Brickhouse.Domain.Translation;
using JV.ResultUtilities;
using JV.ResultUtilities.Exceptions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Api.Mvc;

namespace Brickhouse.Admin.Api.Controllers.Tools;

/// <summary>What the editor needs around editing: feature flags, preview tokens and machine translation.</summary>
[ApiController]
[Authorize(Policy = AdminPolicies.ContentEditor)]
[Route("api")]
[Produces("application/json")]
[ProducesResponseType(401, Description = "No access token was found or it has expired.")]
[ProducesResponseType(403, Description = "The user holds neither content role.")]
public class ToolsController(
    IMachineTranslator translator, PreviewTokens previewTokens, ILogger<ToolsController> logger) : ControllerBase
{
    [HttpGet("features")]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Get the optional features.")]
    [EndpointDescription("Tells which optional features this installation has configured.")]
    [ProducesResponseType<FeaturesResponse>(200, Description = "The features.")]
    public ActionResult<FeaturesResponse> Features() => Ok(new FeaturesResponse { MachineTranslation = translator.IsConfigured });

    [HttpPost("preview-tokens")]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Issue a preview token.")]
    [EndpointDescription("Issues a 30-minute token that unlocks the Public API's draft preview endpoints.")]
    [ProducesResponseType<PreviewTokenResponse>(200, Description = "The token.")]
    public ActionResult<PreviewTokenResponse> IssuePreviewToken() =>
        Ok(PreviewTokenResponse.Map(previewTokens.Issue(User.Subject())));

    [HttpPost("translations")]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Translate texts with DeepL.")]
    [EndpointDescription("Translates up to 50 texts between two languages, keeping Markdown syntax. 404 when machine translation is not configured; 502 when DeepL fails.")]
    [ProducesResponseType<TranslationResponse>(200, Description = "The translations.")]
    [ProducesResponseType<ValidationProblemDetails>(400, Description = "Invalid languages or too many texts.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "Machine translation is not configured.")]
    [ProducesResponseType<ProblemDetails>(502, Description = "DeepL did not translate.")]
    public async Task<ActionResult<TranslationResponse>> Translate(
        [FromBody] TranslationRequest request, CancellationToken cancellationToken)
    {
        if (!translator.IsConfigured)
        {
            return this.ResultProblem(Result.Error(ValidationKeys.Translation.NotConfigured), StatusCodes.Status404NotFound);
        }

        Validate(request);
        try
        {
            var texts = await translator.TranslateAsync(
                new MachineTranslationRequest(request.SourceLanguage, request.TargetLanguage, request.Format, request.Texts),
                cancellationToken);
            return Ok(new TranslationResponse { Texts = texts });
        }
        catch (HttpRequestException exception)
        {
            logger.LogWarning(exception, "DeepL failed with {StatusCode}.", (int?)exception.StatusCode);
            return this.ResultProblem(Result.Error(ValidationKeys.Translation.Failed), StatusCodes.Status502BadGateway);
        }
    }

    private static void Validate(TranslationRequest request)
    {
        if (!Language.IsValidCode(request.SourceLanguage) || !Language.IsValidCode(request.TargetLanguage)
            || request.SourceLanguage == request.TargetLanguage)
        {
            throw new ResultException(ValidationKeys.Translation.LanguageInvalid);
        }

        if (request.Texts.Count > MachineTranslationRequest.MaxTexts)
        {
            throw new ResultException(new[]
            {
                JV.ResultUtilities.ValidationMessage.ValidationMessage.Create(
                    ValidationKeys.Translation.TooManyTexts, MachineTranslationRequest.MaxTexts),
            });
        }
    }
}
