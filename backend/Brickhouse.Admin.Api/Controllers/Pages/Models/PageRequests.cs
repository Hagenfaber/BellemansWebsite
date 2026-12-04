using System.ComponentModel;
using System.ComponentModel.DataAnnotations;

namespace Brickhouse.Admin.Api.Controllers.Pages.Models;

public class CreatePageRequest
{
    [Description("The page title in the default language; it becomes the navigation label and the meta title.")]
    public required string? Title { get; init; }

    [Description("The address in the default language, such as 'over-ons'. Derived from the title when empty.")]
    public string? Slug { get; init; }
}

public class PageOrderRequest
{
    [Description("Every page id exactly once, in the new order.")]
    [Required]
    public required IReadOnlyList<Guid> PageIds { get; init; }
}

public class ScheduleRequest
{
    [Description("When to publish the draft (UTC, in the future), or null to cancel the schedule.")]
    public DateTime? PublishAt { get; init; }
}
