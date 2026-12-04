using Brickhouse.Admin.Api.Authentication;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Export;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Brickhouse.Admin.Api.Controllers.Export;

[ApiController]
[Authorize(Policy = AdminPolicies.ContentAdmin)]
[Route("api/export")]
[ProducesResponseType(401, Description = "No access token was found or it has expired.")]
[ProducesResponseType(403, Description = "The user is not a content admin.")]
public class ExportController(SiteExporter exporter, TimeProvider time) : ControllerBase
{
    private const string JsonContentType = "application/json";

    [HttpGet]
    [Authorize(Policy = AdminPolicies.ContentAdmin)]
    [EndpointSummary("Export the site.")]
    [EndpointDescription("Downloads everything as one JSON file: languages, globals and pages (draft and published, in the seed's document format), redirects, and the media metadata with the URLs of every stored file.")]
    [ProducesResponseType<SiteExport>(200, JsonContentType, Description = "The export file.")]
    public async Task<IActionResult> Export(CancellationToken cancellationToken)
    {
        var export = await exporter.ExportAsync(cancellationToken);
        var fileName = $"site-export-{time.GetUtcNow():yyyyMMdd-HHmmss}.json";
        return File(System.Text.Encoding.UTF8.GetBytes(DocumentJson.Serialize(export)), JsonContentType, fileName);
    }
}
