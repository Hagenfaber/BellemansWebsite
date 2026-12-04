using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Publishing;

namespace Brickhouse.Admin.Api.Controllers.Shared;

/// <summary>A draft save of a page or the globals.</summary>
public class SaveDraftRequest<TDocument>
{
    [Description("The revision the editor's copy is based on; a stale revision is refused with 409.")]
    public required int Revision { get; init; }

    [Description("The complete draft document.")]
    [Required]
    public required TDocument Document { get; init; }
}

public class SaveDraftResponse
{
    [Description("The new revision; send it with the next save.")]
    public required int Revision { get; init; }

    [Description("When the draft was saved (UTC).")]
    public required DateTime UpdatedAt { get; init; }

    [Description("Warnings about incomplete content; a saved draft has no errors.")]
    public required IReadOnlyList<Issue> Issues { get; init; }

    public static SaveDraftResponse Map<TDocument>(PublishableEntity<TDocument> entity, IReadOnlyList<Issue> issues)
        where TDocument : class => new()
        {
            Revision = entity.Revision,
            UpdatedAt = entity.DraftUpdatedAt,
            Issues = issues,
        };
}

public class VersionSummaryResponse
{
    public required int Number { get; init; }
    public required DateTime PublishedAt { get; init; }
    public required string PublishedBy { get; init; }

    public static VersionSummaryResponse Map(PageVersion version) => new()
    {
        Number = version.Number,
        PublishedAt = version.PublishedAt,
        PublishedBy = version.PublishedBy,
    };

    public static VersionSummaryResponse Map(Domain.Globals.GlobalsVersion version) => new()
    {
        Number = version.Number,
        PublishedAt = version.PublishedAt,
        PublishedBy = version.PublishedBy,
    };
}

public class VersionDetailResponse<TDocument>
{
    public required int Number { get; init; }
    public required DateTime PublishedAt { get; init; }
    public required string PublishedBy { get; init; }

    [Description("The document as it was published.")]
    public required TDocument Document { get; init; }
}
