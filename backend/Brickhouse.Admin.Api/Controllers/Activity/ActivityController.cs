using Brickhouse.Admin.Api.Authentication;
using Brickhouse.Admin.Api.Controllers.Activity.Models;
using Brickhouse.Domain.Activity;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Brickhouse.Admin.Api.Controllers.Activity;

[ApiController]
[Authorize(Policy = AdminPolicies.ContentEditor)]
[Route("api/activity")]
[Produces("application/json")]
[ProducesResponseType(401, Description = "No access token was found or it has expired.")]
[ProducesResponseType(403, Description = "The user holds neither content role.")]
public class ActivityController(IActivityRepository repository) : ControllerBase
{
    private const int DefaultLimit = 50;

    [HttpGet]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("List recent activity.")]
    [EndpointDescription("Lists what editors, the seeder and the scheduler did, newest first (at most 200).")]
    [ProducesResponseType<List<ActivityEntryResponse>>(200, Description = "The activity.")]
    public async Task<ActionResult<List<ActivityEntryResponse>>> List(
        [FromQuery] int limit = DefaultLimit, CancellationToken cancellationToken = default)
    {
        var entries = await repository.ListRecentNonTrackingAsync(Math.Clamp(limit, 1, ActivityLog.MaxListed), cancellationToken);
        return Ok(entries.Select(ActivityEntryResponse.Map).ToList());
    }
}
