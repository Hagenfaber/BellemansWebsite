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

    [Fact]
    public void The_product_section_library_tells_the_content_analysis_the_headings()
    {
        var model = new ContentModelProvider(new EmbeddedContentModelSource()).Definition;

        SeoRoleOf(model, "videoHero", "title").Should().Be(SeoRoles.Heading1);
        SeoRoleOf(model, "imageHero", "title").Should().Be(SeoRoles.Heading1);
        SeoRoleOf(model, "contactDetails", "title").Should().Be(SeoRoles.Heading2);
        model.FindSectionType("cardGrid")!.Fields.Single(field => field.Name == "items").Fields
            .Single(field => field.Name == "title").SeoRole.Should().Be(SeoRoles.Heading3);
        model.FindSectionType("contactForm")!.ExcludeFromSeoAnalysis.Should().BeTrue();
        model.SectionTypes.Where(sectionType => sectionType.Type != "contactForm")
            .Should().OnlyContain(sectionType => !sectionType.ExcludeFromSeoAnalysis);
    }

    [Fact]
    public void The_product_section_library_has_the_optional_person_globals()
    {
        var globals = new ContentModelProvider(new EmbeddedContentModelSource()).Definition.Globals.Fields;

        var person = globals.Where(field => field.Name.StartsWith("person", StringComparison.Ordinal)).ToList();

        person.Select(field => (field.Name, field.Kind, field.IsTranslatable)).Should().Equal(
            ("personName", FieldKind.Text, false),
            ("personJobTitle", FieldKind.Text, true),
            ("personDescription", FieldKind.LongText, true),
            ("personImage", FieldKind.Image, true),
            ("personCredentials", FieldKind.List, false),
            ("personKnowsAbout", FieldKind.List, false));
        person.Should().OnlyContain(field => !field.Required && field.Group == "organization");
    }

    [Fact]
    public void The_bellemans_bundle_names_its_founder_and_the_template_does_not()
    {
        GlobalValues(RepositorySites.Bellemans).GetProperty("personName").GetString().Should().Be("Dieter Bellemans");
        GlobalValues(RepositorySites.Bellemans).GetProperty("personKnowsAbout").GetArrayLength().Should().Be(4);
        GlobalValues(RepositorySites.Template).TryGetProperty("personName", out _).Should().BeFalse();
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
        report.RedirectsAdded.Should().Be(OptionalCountOf(seedPath, "pages.json", "redirects"));
        report.ContactEmailTemplatesAdded.Should().Be(ContactEmailCountOf(seedPath));
    }

    [Fact]
    public async Task The_bellemans_bundle_seeds_its_contact_emails()
    {
        var database = await SharedPostgres.CreateDatabaseAsync();

        await DatabaseRunner.MigrateAndSeedAsync(
            database, RepositorySites.SeedPath(RepositorySites.Bellemans), new EmbeddedContentModelSource(), new InMemoryMediaStorage());

        (await DatabaseRunner.ScalarAsync<string>(database,
            "SELECT string_agg(kind || ':' || coalesce(language_code, '-') || ':' || enabled || ':' || subject, '|' ORDER BY kind DESC, language_code DESC) FROM contact_email_templates"))
            .Should().Be(
                "Notification:-:true:Nieuw contactbericht van {{name}}"
                + "|AutoReply:nl:true:Bedankt voor je bericht, {{name}}"
                + "|AutoReply:en:true:Thanks for your message, {{name}}");
        (await DatabaseRunner.ScalarAsync<string>(database,
            "SELECT html FROM contact_email_templates WHERE language_code = 'en'"))
            .Should().Contain("Hi {{name}},").And.Contain("Kind regards,<br>Dieter Bellemans").And.Contain("data:image/png;base64,");
    }

    [Fact]
    public void The_bellemans_bundle_has_a_blog_with_the_old_wiki_article_as_its_first_post()
    {
        using var document = JsonDocument.Parse(File.ReadAllText(Path.Combine(RepositorySites.SeedPath(RepositorySites.Bellemans), "pages.json")));
        var pages = document.RootElement.GetProperty("pages").EnumerateArray().ToList();
        var blog = pages.Single(page => page.GetProperty("document").GetProperty("localized").GetProperty("nl").GetProperty("slug").GetString() == "blog");
        var post = pages.Single(page => page.TryGetProperty("kind", out var kind) && kind.GetString() == "post");

        post.GetProperty("parentId").GetString().Should().Be(blog.GetProperty("id").GetString());
        post.GetProperty("document").GetProperty("sections")[0].GetProperty("type").GetString().Should().Be("article");
        document.RootElement.GetProperty("redirects").EnumerateArray().Select(redirect => redirect.GetProperty("fromPath").GetString())
            .Should().Equal("/wiki", "/en/wiki");
    }

    private static string? SeoRoleOf(ContentModelDefinition model, string sectionType, string field) =>
        model.FindSectionType(sectionType)!.Fields.Single(candidate => candidate.Name == field).SeoRole;

    private static JsonElement GlobalValues(string site)
    {
        using var document = JsonDocument.Parse(File.ReadAllText(Path.Combine(RepositorySites.SeedPath(site), "pages.json")));
        return document.RootElement.GetProperty("globals").GetProperty("values").Clone();
    }

    private static int ContactEmailCountOf(string seedPath)
    {
        var path = Path.Combine(seedPath, "contact-emails.json");
        if (!File.Exists(path))
        {
            return 0;
        }

        using var document = JsonDocument.Parse(File.ReadAllText(path));
        var notification = document.RootElement.TryGetProperty("notification", out _) ? 1 : 0;
        return notification + OptionalCountOf(seedPath, "contact-emails.json", "autoReplies");
    }

    private static int OptionalCountOf(string seedPath, string file, string property)
    {
        using var document = JsonDocument.Parse(File.ReadAllText(Path.Combine(seedPath, file)));
        return document.RootElement.TryGetProperty(property, out var items) ? items.GetArrayLength() : 0;
    }

    private static int CountOf(string seedPath, string file, string property)
    {
        var path = Path.Combine(seedPath, file);
        File.Exists(path).Should().BeTrue($"{path} is part of the site bundle");
        using var document = JsonDocument.Parse(File.ReadAllText(path));
        return document.RootElement.GetProperty(property).GetArrayLength();
    }
}
