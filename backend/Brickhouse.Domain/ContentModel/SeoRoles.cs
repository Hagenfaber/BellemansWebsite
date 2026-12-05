namespace Brickhouse.Domain.ContentModel;

/// <summary>
/// What a field is to the admin's SEO content analysis (<see cref="FieldDefinition.SeoRole"/>): a heading
/// of a level, or text to leave out. A field without a role is analysed as body text.
/// </summary>
public static class SeoRoles
{
    public const string Heading1 = "h1";
    public const string Heading2 = "h2";
    public const string Heading3 = "h3";
    public const string Ignore = "ignore";

    public static readonly IReadOnlySet<string> Headings =
        new HashSet<string>(StringComparer.Ordinal) { Heading1, Heading2, Heading3 };

    public static readonly IReadOnlySet<string> All =
        new HashSet<string>(StringComparer.Ordinal) { Heading1, Heading2, Heading3, Ignore };

    /// <summary>Only plain text renders as a heading; <see cref="Ignore"/> fits any kind.</summary>
    public static bool FitsKind(string role, FieldKind kind) =>
        !Headings.Contains(role) || kind is FieldKind.Text or FieldKind.LongText;
}
