using System.ComponentModel;
using Brickhouse.Domain.Redirects;

namespace Brickhouse.Admin.Api.Controllers.Redirects.Models;

public class RedirectRequest
{
    [Description("The old path, such as /oude-pagina; normalised (lowercase, no query or trailing slash).")]
    public required string? FromPath { get; init; }

    [Description("Where it goes, such as /nieuwe-pagina.")]
    public required string? ToPath { get; init; }

    [Description("301 (permanent) or 302 (temporary).")]
    public int StatusCode { get; init; } = Redirect.Permanent;

    public RedirectRule ToRule() => new(FromPath ?? string.Empty, ToPath ?? string.Empty, StatusCode);
}

public class RedirectResponse
{
    public required Guid Id { get; init; }
    public required string FromPath { get; init; }
    public required string ToPath { get; init; }
    public required int StatusCode { get; init; }

    [Description("Created when a published page's address changed or a page was deleted with a replacement.")]
    public required bool Automatic { get; init; }

    public required DateTime CreatedAt { get; init; }
    public required string CreatedBy { get; init; }
    public required long HitCount { get; init; }
    public DateTime? LastHitAt { get; init; }

    public static RedirectResponse Map(Redirect redirect) => new()
    {
        Id = redirect.Id,
        FromPath = redirect.FromPath,
        ToPath = redirect.ToPath,
        StatusCode = redirect.StatusCode,
        Automatic = redirect.IsAutomatic,
        CreatedAt = redirect.CreatedAt,
        CreatedBy = redirect.CreatedBy,
        HitCount = redirect.HitCount,
        LastHitAt = redirect.LastHitAt,
    };
}
