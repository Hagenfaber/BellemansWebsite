using System.ComponentModel;
using Brickhouse.Domain.Activity;

namespace Brickhouse.Admin.Api.Controllers.Activity.Models;

public class ActivityEntryResponse
{
    public required DateTime At { get; init; }

    [Description("The editor's display name, seed or scheduler.")]
    public required string User { get; init; }

    [Description("A stable dotted code such as page.published.")]
    public required string Action { get; init; }

    [Description("page, globals, media, redirect or contactRequest.")]
    public required string TargetType { get; init; }

    public Guid? TargetId { get; init; }

    [Description("The target's label at the time.")]
    public required string TargetLabel { get; init; }

    public static ActivityEntryResponse Map(ActivityEntry entry) => new()
    {
        At = entry.At,
        User = entry.User,
        Action = entry.Action,
        TargetType = entry.TargetType,
        TargetId = entry.TargetId,
        TargetLabel = entry.TargetLabel,
    };
}
