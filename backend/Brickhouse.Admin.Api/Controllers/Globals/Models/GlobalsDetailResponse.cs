using System.ComponentModel;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Globals;
using Brickhouse.Domain.Publishing;

namespace Brickhouse.Admin.Api.Controllers.Globals.Models;

public class GlobalsDetailResponse
{
    [Description("The draft's revision; send it with the next draft save.")]
    public required int Revision { get; init; }

    public required PublicationStatus Status { get; init; }
    public required GlobalsDocument Draft { get; init; }
    public GlobalsDocument? Published { get; init; }

    [Description("The draft's issues: warnings while editing, and what would block publication.")]
    public required IReadOnlyList<Issue> Issues { get; init; }

    public required DateTime DraftUpdatedAt { get; init; }
    public required string DraftUpdatedBy { get; init; }
    public DateTime? PublishedAt { get; init; }
    public string? PublishedBy { get; init; }

    public static GlobalsDetailResponse Map(GlobalsChange change) => new()
    {
        Revision = change.Globals.Revision,
        Status = change.Globals.Status,
        Draft = change.Globals.Draft,
        Published = change.Globals.Published,
        Issues = change.Issues,
        DraftUpdatedAt = change.Globals.DraftUpdatedAt,
        DraftUpdatedBy = change.Globals.DraftUpdatedBy,
        PublishedAt = change.Globals.PublishedAt,
        PublishedBy = change.Globals.PublishedBy,
    };
}
