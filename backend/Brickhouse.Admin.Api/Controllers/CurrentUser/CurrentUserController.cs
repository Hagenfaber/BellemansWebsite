using Brickhouse.Admin.Api.Authentication;
using Brickhouse.Admin.Api.Controllers.CurrentUser.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Brickhouse.Admin.Api.Controllers.CurrentUser;

[ApiController]
[Authorize(Policy = AdminPolicies.ContentEditor)]
[Route("api/me")]
[Produces("application/json")]
[ProducesResponseType(401, Description = "No access token was found or it has expired.")]
[ProducesResponseType(403, Description = "The user holds neither content role.")]
public class CurrentUserController : ControllerBase
{
    [HttpGet]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Get the signed-in user.")]
    [EndpointDescription("Reports the signed-in user's subject, display name, email and content roles from the access token.")]
    [ProducesResponseType<CurrentUserResponse>(200, Description = "The signed-in user.")]
    public ActionResult<CurrentUserResponse> Get() => Ok(CurrentUserResponse.Map(User));
}
