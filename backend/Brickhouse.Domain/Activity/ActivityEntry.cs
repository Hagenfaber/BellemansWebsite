using Brickhouse.Domain.Publishing;
using Shared.Domain;

namespace Brickhouse.Domain.Activity;

/// <summary>Something an editor (or the seeder or scheduler) did, for the activity feed.</summary>
public sealed class ActivityEntry : Entity
{
    public DateTime At { get; private set; }
    public string User { get; private set; } = string.Empty;
    public string Action { get; private set; } = string.Empty;
    public string TargetType { get; private set; } = string.Empty;
    public Guid? TargetId { get; private set; }
    public string TargetLabel { get; private set; } = string.Empty;

    private ActivityEntry()
    {
    }

    public static ActivityEntry Create(string action, ActivityTarget target, Edit edit) => new()
    {
        Id = Guid.CreateVersion7(),
        At = edit.At,
        User = edit.User,
        Action = action,
        TargetType = target.Type,
        TargetId = target.Id,
        TargetLabel = target.Label,
    };
}

/// <param name="Type">One of <see cref="ActivityTargets"/>.</param>
/// <param name="Id">The target's id; null for the globals and the page order.</param>
/// <param name="Label">A human label at the time, such as the page's navigation label.</param>
public sealed record ActivityTarget(string Type, Guid? Id, string Label);

public static class ActivityTargets
{
    public const string Page = "page";
    public const string Globals = "globals";
    public const string Media = "media";
    public const string Redirect = "redirect";
    public const string ContactRequest = "contactRequest";
    public const string ContactEmail = "contactEmail";
}

/// <summary>Every activity action code. Stable: the admin labels them.</summary>
public static class ActivityActions
{
    public const string PageCreated = "page.created";
    public const string PageDuplicated = "page.duplicated";
    public const string PageDeleted = "page.deleted";
    public const string PagePublished = "page.published";
    public const string PageDiscarded = "page.discarded";
    public const string PageScheduled = "page.scheduled";
    public const string PageUnscheduled = "page.unscheduled";
    public const string PageScheduledPublishFailed = "page.scheduledPublishFailed";
    public const string PageRestored = "page.restored";
    public const string PagesReordered = "pages.reordered";
    public const string GlobalsPublished = "globals.published";
    public const string GlobalsDiscarded = "globals.discarded";
    public const string GlobalsRestored = "globals.restored";
    public const string MediaUploaded = "media.uploaded";
    public const string MediaUpdated = "media.updated";
    public const string MediaDeleted = "media.deleted";
    public const string RedirectCreated = "redirect.created";
    public const string RedirectUpdated = "redirect.updated";
    public const string RedirectDeleted = "redirect.deleted";
    public const string ContactRetried = "contact.retried";
    public const string ContactDeleted = "contact.deleted";
    public const string ContactEmailUpdated = "contactEmail.updated";
    public const string ContactEmailReset = "contactEmail.reset";
    public const string ContactEmailTested = "contactEmail.tested";

    public static readonly IReadOnlyList<string> All =
    [
        PageCreated, PageDuplicated, PageDeleted, PagePublished, PageDiscarded, PageScheduled, PageUnscheduled,
        PageScheduledPublishFailed, PageRestored, PagesReordered, GlobalsPublished, GlobalsDiscarded, GlobalsRestored,
        MediaUploaded, MediaUpdated, MediaDeleted, RedirectCreated, RedirectUpdated, RedirectDeleted,
        ContactRetried, ContactDeleted, ContactEmailUpdated, ContactEmailReset, ContactEmailTested,
    ];
}
