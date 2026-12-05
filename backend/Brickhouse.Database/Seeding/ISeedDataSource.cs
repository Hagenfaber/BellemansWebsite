using Brickhouse.Domain.Seeding;

namespace Brickhouse.Database.Seeding;

/// <summary>
/// Where the seed files come from: <c>languages.json</c>, <c>pages.json</c>, <c>media.json</c> and the
/// optional <c>contact-emails.json</c>, plus the media files under <c>media/</c> and the files those
/// name. A null stream means the file is absent.
/// </summary>
public interface ISeedDataSource : ISeedFiles
{
    Stream? OpenLanguages();
    Stream? OpenPages();
    Stream? OpenMedia();
    Stream? OpenContactEmails();

    /// <summary>A file at <paramref name="relativePath"/> under the seed directory itself, such as an e-mail's HTML.</summary>
    Stream? OpenSeedFile(string relativePath);
}
