using Brickhouse.Domain.Seeding;

namespace Brickhouse.Database.Seeding;

/// <summary>
/// Where the seed files come from: <c>languages.json</c>, <c>pages.json</c> and <c>media.json</c>, plus the
/// media files under <c>media/</c>. A null stream means the file is absent.
/// </summary>
public interface ISeedDataSource : ISeedFiles
{
    Stream? OpenLanguages();
    Stream? OpenPages();
    Stream? OpenMedia();
}
