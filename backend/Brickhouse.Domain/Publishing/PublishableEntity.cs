using Brickhouse.Domain.Documents;
using JV.ResultUtilities;
using Shared.Domain;

namespace Brickhouse.Domain.Publishing;

/// <summary>
/// A document edited as a draft and published as an immutable copy: pages and the globals. Every
/// draft change raises <see cref="Revision"/>, so a save based on an older revision is refused
/// rather than overwriting someone else's work.
/// </summary>
public abstract class PublishableEntity<TDocument> : Entity
    where TDocument : class
{
    public TDocument Draft { get; private set; } = null!;
    public int Revision { get; private set; }
    public DateTime DraftUpdatedAt { get; private set; }
    public string DraftUpdatedBy { get; private set; } = string.Empty;
    public TDocument? Published { get; private set; }
    public DateTime? PublishedAt { get; private set; }
    public string? PublishedBy { get; private set; }

    /// <summary>The number of the latest published version; 0 before the first publication.</summary>
    public int LatestVersion { get; private set; }

    public PublicationStatus Status
    {
        get
        {
            if (Published is null)
            {
                return PublicationStatus.Draft;
            }

            return DocumentJson.AreEqual(Draft, Published) ? PublicationStatus.Published : PublicationStatus.Changed;
        }
    }

    public Result SaveDraft(int expectedRevision, TDocument document, Edit edit)
    {
        if (expectedRevision != Revision)
        {
            return Result.Error(ValidationKeys.Publishing.StaleRevision, Revision);
        }

        ReplaceDraft(document, edit);
        return Result.Ok();
    }

    /// <summary>Throws the draft away: the published document becomes the draft again.</summary>
    public Result Discard(Edit edit)
    {
        if (Published is null)
        {
            return Result.Error(ValidationKeys.Publishing.NothingPublished);
        }

        ReplaceDraft(DocumentJson.Clone(Published), edit);
        return Result.Ok();
    }

    /// <summary>Copies an earlier version into the draft; publishing it is a separate step.</summary>
    public void RestoreDraft(TDocument document, Edit edit) => ReplaceDraft(DocumentJson.Clone(document), edit);

    protected void ReplaceDraft(TDocument document, Edit edit)
    {
        Draft = document;
        Revision++;
        DraftUpdatedAt = edit.At;
        DraftUpdatedBy = edit.User;
    }

    /// <summary>Makes the draft the published document. Returns the new version number.</summary>
    protected int MarkPublished(Edit edit)
    {
        Published = DocumentJson.Clone(Draft);
        PublishedAt = edit.At;
        PublishedBy = edit.User;
        LatestVersion++;
        return LatestVersion;
    }
}
