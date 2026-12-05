namespace Brickhouse.Domain.Pages;

/// <summary>
/// What a page is: an ordinary page (in the page order, optionally in the navigation) or a post that
/// belongs to a blog page and lives under its path (<c>/blog/my-post</c>).
/// </summary>
public enum PageKind
{
    Page,
    Post,
}
