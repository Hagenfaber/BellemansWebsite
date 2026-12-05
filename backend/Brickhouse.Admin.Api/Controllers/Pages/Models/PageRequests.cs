using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using Brickhouse.Domain.Pages;

namespace Brickhouse.Admin.Api.Controllers.Pages.Models;

public class CreatePageRequest
{
    [Description("The page title in the default language; it becomes the navigation label and the meta title.")]
    public required string? Title { get; init; }

    [Description("The address in the default language, such as 'over-ons'. Derived from the title when empty.")]
    public string? Slug { get; init; }

    [Description("page (the default) or post. A post lives under its blog page's address and is never in the navigation or the page order.")]
    public PageKind? Kind { get; init; }

    [Description("A post's blog page: a page that is neither the home page nor a post. Must be empty for a page.")]
    public Guid? ParentId { get; init; }

    [Description("A post's date (YYYY-MM-DD); today when empty. Ignored for a page.")]
    public DateOnly? Date { get; init; }

    public NewPage ToNewPage() => new(Title, Slug, Kind ?? PageKind.Page, ParentId, Date);
}

public class PageOrderRequest
{
    [Description("Every page id exactly once (posts excluded), in the new order.")]
    [Required]
    public required IReadOnlyList<Guid> PageIds { get; init; }
}

public class ScheduleRequest
{
    [Description("When to publish the draft (UTC, in the future), or null to cancel the schedule.")]
    public DateTime? PublishAt { get; init; }
}
