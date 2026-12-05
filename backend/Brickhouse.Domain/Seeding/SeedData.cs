using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Redirects;

namespace Brickhouse.Domain.Seeding;

/// <summary>
/// What the seed files declare: <c>languages.json</c>, <c>pages.json</c> (globals, pages and redirects),
/// <c>media.json</c> and the optional <c>contact-emails.json</c>.
/// </summary>
public sealed record SeedData(
    IReadOnlyList<LanguageSeed> Languages,
    GlobalsDocument? Globals,
    IReadOnlyList<PageSeed> Pages,
    IReadOnlyList<MediaSeed> Media)
{
    /// <summary>Redirects the site starts with, such as addresses of the old website.</summary>
    public IReadOnlyList<RedirectRule> Redirects { get; init; } = [];

    /// <summary>The contact e-mail templates the site starts with; null when the bundle has none.</summary>
    public ContactEmailsSeed? ContactEmails { get; init; }
}

public sealed record LanguageSeed(string Code, string Name, bool IsDefault, bool IsPublished);

/// <param name="Kind">A page or a post.</param>
/// <param name="ParentId">A post's blog page: a seeded page that is neither home nor a post.</param>
public sealed record PageSeed(Guid Id, bool IsHome, int SortOrder, PageDocument Document, PageKind Kind = PageKind.Page, Guid? ParentId = null);

/// <param name="Id">The id the seeded documents refer to.</param>
/// <param name="Kind">Image or video.</param>
/// <param name="File">The path under <c>Seed/media/</c>.</param>
/// <param name="FocalX">0–1 from the left.</param>
/// <param name="FocalY">0–1 from the top.</param>
/// <param name="Alt">Default alt text per language code.</param>
public sealed record MediaSeed(
    Guid Id, MediaKind Kind, string File, double FocalX, double FocalY, IReadOnlyDictionary<string, string> Alt);

/// <param name="Notification">The e-mail to the site owner; null keeps the built-in one.</param>
/// <param name="AutoReplies">The automatic replies, one per language.</param>
public sealed record ContactEmailsSeed(ContactEmailSeed? Notification, IReadOnlyList<ContactEmailSeed> AutoReplies);

/// <param name="LanguageCode">The automatic reply's language; null for the notification.</param>
/// <param name="Html">The HTML read from the seed's <c>htmlFile</c>; null when that file is missing.</param>
public sealed record ContactEmailSeed(string? LanguageCode, bool Enabled, string? Subject, string? Html);

/// <summary>The media files that come with the seed.</summary>
public interface ISeedFiles
{
    /// <summary>The file at <paramref name="relativePath"/> under <c>Seed/media/</c>, or null when it is missing.</summary>
    Stream? Open(string relativePath);
}
