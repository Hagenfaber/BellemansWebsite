using Brickhouse.Domain.Activity;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Publishing;
using JV.ResultUtilities;

namespace Brickhouse.Domain.Pages;

/// <summary>
/// Editing page drafts: creating, duplicating, saving (refused when stale or structurally wrong),
/// discarding and restoring versions. Every result carries the draft's issues.
/// </summary>
public sealed class PageEditingService(
    IPageRepository pages,
    DocumentValidator validator,
    DocumentValidationContextFactory contexts,
    ActivityLog activity)
{
    public async Task<Result<PageChange>> GetAsync(Guid id, CancellationToken cancellationToken)
    {
        var page = await pages.GetWithRoutesAsync(id, cancellationToken);
        if (page is null)
        {
            return Result.Error(ValidationKeys.Page.NotFound, id);
        }

        var context = await contexts.CreateAsync(cancellationToken);
        return new PageChange(page, Validate(page, page.Draft, context), Applied: true);
    }

    /// <summary>A blank page, published in no language yet, with the title and slug in the default language.</summary>
    public Task<Result<PageChange>> CreateAsync(string? title, string? slug, Edit edit, CancellationToken cancellationToken) =>
        CreateAsync(new NewPage(title, slug), edit, cancellationToken);

    /// <summary>
    /// A blank page or post, published in no language yet, with the title and slug in the default language.
    /// A post belongs to a page that is neither home nor a post, and is dated today unless a date is given.
    /// </summary>
    public async Task<Result<PageChange>> CreateAsync(NewPage request, Edit edit, CancellationToken cancellationToken)
    {
        var titleCheck = CheckTitle(request.Title);
        if (titleCheck.IsFailure)
        {
            return titleCheck;
        }

        if (request.Kind == PageKind.Page && request.ParentId is not null)
        {
            return Result.Error(ValidationKeys.Page.ParentNotAllowed);
        }

        var context = await contexts.CreateAsync(cancellationToken);
        var document = BlankDocument(request.Title!.Trim(), request.Slug, context.DefaultLanguage);
        if (request.Kind == PageKind.Page)
        {
            return Add(Page.Create(document, await NextSortOrderAsync(cancellationToken), edit), context, ActivityActions.PageCreated, edit);
        }

        return await AddPostAsync(request, document, context, edit, cancellationToken);
    }

    private async Task<Result<PageChange>> AddPostAsync(
        NewPage request, PageDocument document, DocumentValidationContext context, Edit edit, CancellationToken cancellationToken)
    {
        var blog = request.ParentId is { } parentId ? await pages.GetNonTrackingAsync(parentId, cancellationToken) : null;
        if (blog is null || blog.IsHome || blog.IsPost)
        {
            return Result.Error(ValidationKeys.Page.BlogPageInvalid);
        }

        var post = document with { Post = new PostMetadata(request.Date ?? DateOnly.FromDateTime(edit.At), CoverImage: null) };
        return Add(Page.CreatePost(blog.Id, post, edit), context, ActivityActions.PageCreated, edit);
    }

    public async Task<Result<PageChange>> DuplicateAsync(Guid id, Edit edit, CancellationToken cancellationToken)
    {
        var source = await pages.GetNonTrackingAsync(id, cancellationToken);
        if (source is null)
        {
            return Result.Error(ValidationKeys.Page.NotFound, id);
        }

        var context = await contexts.CreateAsync(cancellationToken);
        var document = WithFreeSlugs(DocumentIds.Regenerate(source.Draft), source.ParentId, context);
        var page = source.ParentId is { } blogId
            ? Page.CreatePost(blogId, document, edit)
            : Page.Create(document, await NextSortOrderAsync(cancellationToken), edit);
        return Add(page, context, ActivityActions.PageDuplicated, edit);
    }

    public async Task<Result<PageChange>> SaveDraftAsync(
        Guid id, int revision, PageDocument document, Edit edit, CancellationToken cancellationToken)
    {
        var page = await pages.GetWithRoutesAsync(id, cancellationToken);
        if (page is null)
        {
            return Result.Error(ValidationKeys.Page.NotFound, id);
        }

        if (revision != page.Revision)
        {
            return Result.Error(ValidationKeys.Publishing.StaleRevision, page.Revision);
        }

        var context = await contexts.CreateAsync(cancellationToken);
        var issues = Validate(page, document, context);
        if (issues.HasErrors())
        {
            return new PageChange(page, issues, Applied: false);
        }

        page.SaveDraft(revision, document, edit);
        return new PageChange(page, issues, Applied: true);
    }

    public async Task<Result<PageChange>> DiscardAsync(Guid id, Edit edit, CancellationToken cancellationToken)
    {
        var page = await pages.GetWithRoutesAsync(id, cancellationToken);
        if (page is null)
        {
            return Result.Error(ValidationKeys.Page.NotFound, id);
        }

        var discarded = page.Discard(edit);
        if (discarded.IsFailure)
        {
            return discarded;
        }

        return await RecordedAsync(page, ActivityActions.PageDiscarded, edit, cancellationToken);
    }

    public async Task<Result<PageChange>> RestoreVersionAsync(Guid id, int number, Edit edit, CancellationToken cancellationToken)
    {
        var page = await pages.GetWithRoutesAsync(id, cancellationToken);
        if (page is null)
        {
            return Result.Error(ValidationKeys.Page.NotFound, id);
        }

        var version = await pages.GetVersionNonTrackingAsync(id, number, cancellationToken);
        if (version is null)
        {
            return Result.Error(ValidationKeys.Publishing.VersionNotFound, number);
        }

        page.RestoreDraft(version.Document, edit);
        return await RecordedAsync(page, ActivityActions.PageRestored, edit, cancellationToken);
    }

    private async Task<PageChange> RecordedAsync(Page page, string action, Edit edit, CancellationToken cancellationToken)
    {
        var context = await contexts.CreateAsync(cancellationToken);
        activity.Record(action, PageTargets.For(page, context.DefaultLanguage), edit);
        return new PageChange(page, Validate(page, page.Draft, context), Applied: true);
    }

    private PageChange Add(Page page, DocumentValidationContext context, string action, Edit edit)
    {
        var issues = Validate(page, page.Draft, context);
        if (issues.HasErrors())
        {
            return new PageChange(page, issues, Applied: false);
        }

        pages.Save(page);
        activity.Record(action, PageTargets.For(page, context.DefaultLanguage), edit);
        return new PageChange(page, issues, Applied: true);
    }

    private IReadOnlyList<Issue> Validate(Page page, PageDocument document, DocumentValidationContext context) =>
        validator.ValidatePage(document, page.Identity, context, ValidationMode.Draft);

    private async Task<int> NextSortOrderAsync(CancellationToken cancellationToken)
    {
        var all = (await pages.GetAllNonTrackingAsync(cancellationToken)).FindAll(page => !page.IsPost);
        return all.Count == 0 ? 0 : all.Max(page => page.SortOrder) + 1;
    }

    private static Result CheckTitle(string? title)
    {
        if (string.IsNullOrWhiteSpace(title))
        {
            return Result.Error(ValidationKeys.Page.TitleRequired);
        }

        return title.Trim().Length > PageLimits.NavigationLabelMaxLength
            ? Result.Error(ValidationKeys.Page.TitleTooLong, PageLimits.NavigationLabelMaxLength)
            : Result.Ok();
    }

    private static PageDocument BlankDocument(string title, string? slug, string defaultLanguage) => new()
    {
        ShowInNavigation = false,
        Localized = new Dictionary<string, PageLocalization>
        {
            [defaultLanguage] = new()
            {
                Slug = string.IsNullOrWhiteSpace(slug) ? Slugs.FromTitle(title) : slug.Trim(),
                NavigationLabel = title,
                MetaTitle = title,
                Published = true,
            },
        },
    };

    /// <summary>
    /// Gives every slug of a copy a numeric suffix no other page (or, for a post, no other post of the
    /// blog page) uses in that language.
    /// </summary>
    private static PageDocument WithFreeSlugs(PageDocument document, Guid? parentId, DocumentValidationContext context) => document with
    {
        Localized = document.Localized.ToDictionary(
            entry => entry.Key,
            entry => entry.Value with { Slug = FreeSlug(entry.Key, entry.Value, parentId, context) }),
    };

    private static string FreeSlug(string language, PageLocalization localization, Guid? parentId, DocumentValidationContext context)
    {
        var stem = localization.Slug.Length > 0 ? localization.Slug : Slugs.FromTitle(localization.NavigationLabel ?? PageLabels.Home);
        var taken = context.Slugs.Where(slug => slug.Language == language && slug.ParentId == parentId)
            .Select(slug => slug.Slug)
            .ToHashSet(StringComparer.Ordinal);
        var suffix = 2;
        while (taken.Contains(WithSuffix(stem, suffix)))
        {
            suffix++;
        }

        return WithSuffix(stem, suffix);
    }

    /// <summary><c>stem-suffix</c>, the stem shortened so the whole stays a valid slug.</summary>
    private static string WithSuffix(string stem, int suffix)
    {
        var ending = $"-{suffix}";
        var room = Slugs.MaxLength - ending.Length;
        return (stem.Length > room ? stem[..room].TrimEnd('-') : stem) + ending;
    }
}

/// <summary>What a new page starts as.</summary>
/// <param name="Title">The title in the default language: the navigation label and the meta title.</param>
/// <param name="Slug">The slug in the default language; derived from the title when empty.</param>
/// <param name="Kind">A page or a post.</param>
/// <param name="ParentId">A post's blog page; must be null for a page.</param>
/// <param name="Date">A post's date; today when null.</param>
public sealed record NewPage(string? Title, string? Slug, PageKind Kind = PageKind.Page, Guid? ParentId = null, DateOnly? Date = null);
