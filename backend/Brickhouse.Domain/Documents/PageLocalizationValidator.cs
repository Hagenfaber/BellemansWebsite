namespace Brickhouse.Domain.Documents;

/// <summary>A page as the validation sees it: which page, whether it is the home page, and a post's blog page.</summary>
public sealed record PageIdentity(Guid Id, bool IsHome, Guid? ParentId = null)
{
    public bool IsPost => ParentId is not null;
}

/// <summary>
/// Checks a page's per-language routing and SEO: slugs (one segment, unique per language among the
/// pages or among the posts of one blog page, never a language code for a page, empty only for home),
/// lengths, the Open Graph image, that home stays published in the default language, and a post's
/// date and cover image (which only posts have).
/// </summary>
public sealed class PageLocalizationValidator(
    DocumentValidationContext context, IssueCollector issues, FieldValueValidator values)
{
    public void Validate(PageDocument document, PageIdentity page)
    {
        foreach (var (code, localization) in document.Localized)
        {
            var path = $"localized.{code}";
            if (!values.CheckLanguage(code, path))
            {
                continue;
            }

            ValidateSlug(page, code, localization, $"{path}.slug");
            values.CheckLength(localization.NavigationLabel, PageLimits.NavigationLabelMaxLength, $"{path}.navigationLabel");
            values.CheckLength(localization.MetaTitle, PageLimits.MetaTitleMaxLength, $"{path}.metaTitle");
            values.CheckLength(localization.MetaDescription, PageLimits.MetaDescriptionMaxLength, $"{path}.metaDescription");
            values.CheckLength(localization.FocusKeyphrase, PageLimits.FocusKeyphraseMaxLength, $"{path}.focusKeyphrase");
            values.CheckLength(localization.Excerpt, PageLimits.ExcerptMaxLength, $"{path}.excerpt");
            if (localization.OgImage is { } image)
            {
                values.ValidateImageReference(image, $"{path}.ogImage");
            }
        }

        if (page.IsHome && !document.IsPublishedIn(context.DefaultLanguage))
        {
            issues.Error($"localized.{context.DefaultLanguage}.published", IssueCodes.HomeMustBePublished,
                "The home page must stay published in the default language.");
        }

        ValidatePost(document.Post, page);
    }

    private void ValidatePost(PostMetadata? post, PageIdentity page)
    {
        if (!page.IsPost)
        {
            if (post is not null)
            {
                issues.Error("post", IssueCodes.PostOnlyOnPosts, "Only an article has a date and a cover image.");
            }

            return;
        }

        if (post?.Date is null)
        {
            issues.Incomplete("post.date", IssueCodes.PostDateRequired, "Enter the article's date.");
        }

        if (post?.CoverImage is { } cover)
        {
            values.ValidateImageReference(cover, "post.coverImage");
        }
    }

    private void ValidateSlug(PageIdentity page, string language, PageLocalization localization, string path)
    {
        var slug = localization.Slug;
        if (page.IsHome)
        {
            CheckHomeSlug(slug, path);
            return;
        }

        if (slug.Length == 0)
        {
            issues.Incomplete(path, IssueCodes.SlugRequired, "Enter the page address.");
            return;
        }

        if (!Slugs.IsValid(slug))
        {
            issues.Error(path, IssueCodes.SlugInvalid, "Use lowercase letters, digits and single hyphens, like 'over-ons'.");
            return;
        }

        if (!page.IsPost && context.LanguageCodes.Contains(slug))
        {
            issues.Error(path, IssueCodes.SlugReservedLanguageCode, $"'{slug}' is a language code and cannot be a page address.");
            return;
        }

        CheckUnique(page, language, localization, path);
    }

    private void CheckHomeSlug(string slug, string path)
    {
        if (slug.Length > 0)
        {
            issues.Error(path, IssueCodes.SlugHomeMustBeEmpty, "The home page has no address of its own.");
        }
    }

    private void CheckUnique(PageIdentity page, string language, PageLocalization localization, string path)
    {
        var clashes = context.Slugs
            .Where(slug => slug.PageId != page.Id && slug.ParentId == page.ParentId
                && slug.Language == language && slug.Slug == localization.Slug)
            .ToList();
        if (clashes.Count == 0)
        {
            return;
        }

        var blocksPublication = issues.Mode == ValidationMode.Publish
            && localization.Published
            && clashes.Exists(clash => clash.IsPublishedRoute);
        var message = page.IsPost
            ? $"Another article of this blog page already uses '{localization.Slug}' in {language}."
            : $"Another page already uses '{localization.Slug}' in {language}.";
        if (blocksPublication)
        {
            issues.Error(path, IssueCodes.SlugDuplicate, message);
            return;
        }

        issues.Warning(path, IssueCodes.SlugDuplicate, message);
    }
}
