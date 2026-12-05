using System.ComponentModel;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Publishing;

namespace Brickhouse.Admin.Api.Controllers.Pages.Models;

public class PageSummaryResponse
{
    public required Guid Id { get; init; }
    public required bool IsHome { get; init; }

    [Description("page or post.")]
    public required PageKind Kind { get; init; }

    [Description("A post's blog page; null for a page.")]
    public Guid? ParentId { get; init; }

    [Description("The page order; 0 for posts, which are ordered by their date.")]
    public required int SortOrder { get; init; }

    public required bool ShowInNavigation { get; init; }

    [Description("The draft's post date and cover image; null for a page.")]
    public PostMetadata? Post { get; init; }

    [Description("The draft's address, navigation label and published flag per language code.")]
    public required IReadOnlyDictionary<string, PageLocalizedSummary> Localized { get; init; }

    [Description("draft (never published), published (live as drafted) or changed (live, with unpublished changes).")]
    public required PublicationStatus Status { get; init; }

    public required DateTime DraftUpdatedAt { get; init; }
    public required string DraftUpdatedBy { get; init; }
    public DateTime? PublishedAt { get; init; }
    public string? PublishedBy { get; init; }
    public DateTime? ScheduledPublishAt { get; init; }

    public static PageSummaryResponse Map(Page page) => new()
    {
        Id = page.Id,
        IsHome = page.IsHome,
        Kind = page.Kind,
        ParentId = page.ParentId,
        SortOrder = page.SortOrder,
        ShowInNavigation = page.Draft.ShowInNavigation,
        Post = page.Draft.Post,
        Localized = page.Draft.Localized.ToDictionary(entry => entry.Key, entry => PageLocalizedSummary.Map(entry.Value)),
        Status = page.Status,
        DraftUpdatedAt = page.DraftUpdatedAt,
        DraftUpdatedBy = page.DraftUpdatedBy,
        PublishedAt = page.PublishedAt,
        PublishedBy = page.PublishedBy,
        ScheduledPublishAt = page.ScheduledPublishAt,
    };
}

public class PageLocalizedSummary
{
    public required string Slug { get; init; }
    public string? NavigationLabel { get; init; }
    public required bool Published { get; init; }

    public static PageLocalizedSummary Map(PageLocalization localization) => new()
    {
        Slug = localization.Slug,
        NavigationLabel = localization.NavigationLabel,
        Published = localization.Published,
    };
}

public class PageDetailResponse
{
    public required Guid Id { get; init; }
    public required bool IsHome { get; init; }

    [Description("page or post.")]
    public required PageKind Kind { get; init; }

    [Description("A post's blog page; null for a page.")]
    public Guid? ParentId { get; init; }

    public required int SortOrder { get; init; }

    [Description("The draft's revision; send it with the next draft save.")]
    public required int Revision { get; init; }

    public required PublicationStatus Status { get; init; }
    public required PageDocument Draft { get; init; }
    public PageDocument? Published { get; init; }

    [Description("The draft's issues: warnings while editing, and what would block publication.")]
    public required IReadOnlyList<Issue> Issues { get; init; }

    public required DateTime DraftUpdatedAt { get; init; }
    public required string DraftUpdatedBy { get; init; }
    public DateTime? PublishedAt { get; init; }
    public string? PublishedBy { get; init; }
    public DateTime? ScheduledPublishAt { get; init; }

    public static PageDetailResponse Map(PageChange change) => new()
    {
        Id = change.Page.Id,
        IsHome = change.Page.IsHome,
        Kind = change.Page.Kind,
        ParentId = change.Page.ParentId,
        SortOrder = change.Page.SortOrder,
        Revision = change.Page.Revision,
        Status = change.Page.Status,
        Draft = change.Page.Draft,
        Published = change.Page.Published,
        Issues = change.Issues,
        DraftUpdatedAt = change.Page.DraftUpdatedAt,
        DraftUpdatedBy = change.Page.DraftUpdatedBy,
        PublishedAt = change.Page.PublishedAt,
        PublishedBy = change.Page.PublishedBy,
        ScheduledPublishAt = change.Page.ScheduledPublishAt,
    };
}
