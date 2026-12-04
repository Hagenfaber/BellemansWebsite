using Brickhouse.Domain.Activity;
using Brickhouse.Domain.Documents;

namespace Brickhouse.Domain.Pages;

/// <summary>
/// The outcome of an edit to a page: the page, the issues of its draft (or of the publication), and
/// whether the change was made. A change is refused, not applied, when the issues contain errors.
/// </summary>
public sealed record PageChange(Page Page, IReadOnlyList<Issue> Issues, bool Applied);

public static class PageTargets
{
    public static ActivityTarget For(Page page, string defaultLanguage) =>
        new(ActivityTargets.Page, page.Id, PageLabels.For(page.Draft, page.IsHome, defaultLanguage));
}
