using System.Security.Claims;
using Brickhouse.Domain.Publishing;

namespace Brickhouse.Admin.Api.Authentication;

public static class EditExtensions
{
    /// <summary>An edit by the signed-in user (their display name) now.</summary>
    public static Edit EditAt(this ClaimsPrincipal user, TimeProvider time) =>
        new(user.DisplayName(), time.GetUtcNow().UtcDateTime);
}
