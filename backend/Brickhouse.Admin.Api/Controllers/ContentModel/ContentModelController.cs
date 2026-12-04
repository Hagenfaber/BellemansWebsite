using System.Text.Json.Nodes;
using Brickhouse.Admin.Api.Authentication;
using Brickhouse.Domain.ContentModel;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Brickhouse.Admin.Api.Controllers.ContentModel;

[ApiController]
[Authorize(Policy = AdminPolicies.ContentEditor)]
[Route("api/content-model")]
[ProducesResponseType(401, Description = "No access token was found or it has expired.")]
[ProducesResponseType(403, Description = "The user holds neither content role.")]
public class ContentModelController(ContentModelProvider contentModel) : ControllerBase
{
    private const string JsonContentType = "application/json";

    [HttpGet]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Get the content model.")]
    [EndpointDescription("Returns the section library (section types, their fields, and the global fields) verbatim from section-types.json.")]
    [ProducesResponseType<JsonObject>(200, JsonContentType, Description = "The section library.")]
    public ContentResult Get() => Content(contentModel.RawJson, JsonContentType);
}
