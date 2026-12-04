using System.Text.Json;
using AwesomeAssertions;
using Brickhouse.Domain.ContentModel;
using Brickhouse.Testing;

namespace Brickhouse.Admin.Api.Tests.Seeding;

/// <summary>
/// The real section library and the real site bundles under <c>sites/</c> load and seed without a single
/// rejected item: what a client's first Admin API start does. The bundles belong to the website; when one
/// of these fails, the report lists every rejected value.
/// </summary>
public class RealSeedBundleTests
{
    [Fact]
    public void The_product_section_library_is_valid()
    {
        var provider = new ContentModelProvider(new EmbeddedContentModelSource());

        provider.IsPresent.Should().BeTrue();
        provider.Definition.SectionTypes.Should().NotBeEmpty();
        provider.Definition.Globals.Fields.Should().NotBeEmpty();
    }

    [Theory]
    [InlineData(RepositorySites.Bellemans)]
    [InlineData(RepositorySites.Template)]
    public async Task The_site_bundle_seeds_cleanly(string site)
    {
        var seedPath = RepositorySites.SeedPath(site);
        var expectedPages = CountOf(seedPath, "pages.json", "pages");
        var expectedMedia = CountOf(seedPath, "media.json", "media");
        var database = await SharedPostgres.CreateDatabaseAsync();

        var report = await DatabaseRunner.MigrateAndSeedAsync(database, seedPath, new EmbeddedContentModelSource(), new InMemoryMediaStorage());

        report.Rejections.Should().BeEmpty(string.Join(Environment.NewLine, report.Rejections.Select(rejection =>
            $"{rejection.Subject}: {string.Join("; ", rejection.Reasons)}")));
        report.PagesAdded.Should().Be(expectedPages).And.BeGreaterThan(0);
        report.MediaAdded.Should().Be(expectedMedia);
        report.GlobalsAdded.Should().BeTrue();
        report.LanguagesAdded.Should().BeGreaterThan(0);
    }

    private static int CountOf(string seedPath, string file, string property)
    {
        var path = Path.Combine(seedPath, file);
        File.Exists(path).Should().BeTrue($"{path} is part of the site bundle");
        using var document = JsonDocument.Parse(File.ReadAllText(path));
        return document.RootElement.GetProperty(property).GetArrayLength();
    }
}
