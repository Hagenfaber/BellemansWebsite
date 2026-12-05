namespace Brickhouse.Database.Seeding;

/// <summary>
/// A site's seed bundle on disk (<c>Site:SeedPath</c>): <c>languages.json</c>, <c>pages.json</c>,
/// <c>media.json</c>, <c>contact-emails.json</c> and the media files under <c>media/</c>. Nothing client-specific is built into the
/// backend; the bundle is mounted (compose: <c>../sites/&lt;slug&gt;/seed</c> at <c>/site/seed</c>).
/// </summary>
public sealed class DirectorySeedDataSource(string? root) : ISeedDataSource
{
    public const string LanguagesFile = "languages.json";
    public const string PagesFile = "pages.json";
    public const string MediaFile = "media.json";
    public const string ContactEmailsFile = "contact-emails.json";
    public const string MediaFolder = "media";

    /// <summary>Whether a seed bundle is configured at all.</summary>
    public bool IsConfigured => !string.IsNullOrWhiteSpace(root);

    public Stream? OpenLanguages() => OpenFile(LanguagesFile);

    public Stream? OpenPages() => OpenFile(PagesFile);

    public Stream? OpenMedia() => OpenFile(MediaFile);

    public Stream? OpenContactEmails() => OpenFile(ContactEmailsFile);

    public Stream? Open(string relativePath) =>
        IsConfigured ? SeedMediaFiles.Open(Path.Combine(root!, MediaFolder), relativePath) : null;

    public Stream? OpenSeedFile(string relativePath) =>
        IsConfigured ? SeedMediaFiles.Open(root!, relativePath) : null;

    private FileStream? OpenFile(string name)
    {
        if (!IsConfigured)
        {
            return null;
        }

        var path = Path.Combine(root!, name);
        return File.Exists(path) ? File.OpenRead(path) : null;
    }
}

/// <summary>Opens a seed file (a media file, an e-mail's HTML) under a root directory, refusing any path that would leave it.</summary>
public static class SeedMediaFiles
{
    public static Stream? Open(string root, string relativePath)
    {
        var rootPath = Path.GetFullPath(root);
        var fullPath = Path.GetFullPath(Path.Combine(rootPath, relativePath));
        if (!fullPath.StartsWith(rootPath + Path.DirectorySeparatorChar, StringComparison.Ordinal) || !File.Exists(fullPath))
        {
            return null;
        }

        return File.OpenRead(fullPath);
    }
}
