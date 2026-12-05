using AwesomeAssertions;
using Brickhouse.Testing;

namespace Brickhouse.Admin.Api.Tests.Seeding;

/// <summary>The startup seeding against real Postgres: the production migrations and initializer over the test site.</summary>
public class SeedingTests
{
    [Fact]
    public async Task First_run_seeds_languages_media_globals_and_published_pages()
    {
        var database = await SharedPostgres.CreateDatabaseAsync();
        var storage = new InMemoryMediaStorage();

        var report = await SeedAsync(database, storage);

        report.Rejections.Should().BeEmpty();
        report.LanguagesAdded.Should().Be(3);
        report.MediaAdded.Should().Be(3);
        report.PagesAdded.Should().Be(3);
        report.GlobalsAdded.Should().BeTrue();
        report.ContactEmailTemplatesAdded.Should().Be(2);
        (await Scalar<string>(database, "SELECT string_agg(kind || ':' || coalesce(language_code, '-') || ':' || subject || ':' || updated_by, '|' ORDER BY kind DESC) FROM contact_email_templates"))
            .Should().Be("Notification:-:Testbericht van {{name}}:seed|AutoReply:nl:Bedankt, {{ name }}:seed");
        (await Scalar<string>(database, "SELECT html FROM contact_email_templates WHERE language_code = 'nl'"))
            .Should().Be(TestSite.ReadFile("seed/contact-emails/auto-reply-nl.html"));
        (await Scalar<string>(database, "SELECT string_agg(language || ':' || slug, ',' ORDER BY language, slug) FROM page_routes"))
            .Should().Be("en:,en:about,nl:,nl:over");
        (await Scalar<long>(database, "SELECT count(*) FROM page_versions WHERE number = 1 AND published_by = 'seed'")).Should().Be(3);
        (await Scalar<long>(database, "SELECT count(*) FROM pages WHERE draft = published")).Should().Be(3);
        (await Scalar<string>(database, $"SELECT array_to_string(widths, ',') FROM media WHERE id = '{TestSite.HeroImageId}'")).Should().Be("320,640,960");
        storage.Keys.Should().Contain($"images/{TestSite.LogoId}/original.png").And.Contain($"videos/{TestSite.ClipId}/clip.mp4");
    }

    [Fact]
    public async Task A_second_run_changes_nothing()
    {
        var database = await SharedPostgres.CreateDatabaseAsync();
        var storage = new InMemoryMediaStorage();
        await SeedAsync(database, storage);
        var snapshot = await SnapshotAsync(database);

        var report = await SeedAsync(database, storage);

        report.LanguagesAdded.Should().Be(0);
        report.MediaAdded.Should().Be(0);
        report.MediaRestored.Should().Be(0);
        report.PagesAdded.Should().Be(0);
        report.GlobalsAdded.Should().BeFalse();
        report.ContactEmailTemplatesAdded.Should().Be(0);
        (await SnapshotAsync(database)).Should().Be(snapshot);
    }

    [Fact]
    public async Task Edited_pages_are_never_overwritten_and_an_emptied_store_is_refilled()
    {
        var database = await SharedPostgres.CreateDatabaseAsync();
        var storage = new InMemoryMediaStorage();
        await SeedAsync(database, storage);
        await DatabaseRunner.ExecuteAsync(database, $"DELETE FROM pages WHERE id = '{TestSite.SecretId}'");
        storage.Clear();

        var report = await SeedAsync(database, storage);

        report.PagesAdded.Should().Be(0, "pages are only seeded into a site without pages");
        report.MediaRestored.Should().Be(3);
        storage.Keys.Should().Contain($"images/{TestSite.HeroImageId}/960.webp");
        (await Scalar<long>(database, "SELECT count(*) FROM pages")).Should().Be(2);
    }

    [Fact]
    public async Task Edited_contact_emails_are_never_overwritten()
    {
        var database = await SharedPostgres.CreateDatabaseAsync();
        var storage = new InMemoryMediaStorage();
        await SeedAsync(database, storage);
        await DatabaseRunner.ExecuteAsync(database, "DELETE FROM contact_email_templates WHERE kind = 'Notification'");

        var report = await SeedAsync(database, storage);

        report.ContactEmailTemplatesAdded.Should().Be(0, "templates are only seeded into a site without any");
        (await Scalar<long>(database, "SELECT count(*) FROM contact_email_templates")).Should().Be(1);
    }

    [Fact]
    public async Task Without_a_seed_path_only_the_schema_is_created()
    {
        var database = await SharedPostgres.CreateDatabaseAsync();

        var report = await DatabaseRunner.MigrateAndSeedAsync(database, string.Empty, TestSite.ContentModel, new InMemoryMediaStorage());

        report.LanguagesAdded.Should().Be(0);
        (await Scalar<long>(database, "SELECT count(*) FROM pages")).Should().Be(0);
    }

    private static Task<Brickhouse.Domain.Seeding.SeedReport> SeedAsync(string database, InMemoryMediaStorage storage) =>
        DatabaseRunner.MigrateAndSeedAsync(database, TestSite.SeedPath, TestSite.ContentModel, storage);

    private static Task<string> SnapshotAsync(string database) =>
        Scalar<string>(database,
            "SELECT (SELECT string_agg(code || is_published || coalesce(updated_at::text, ''), ',' ORDER BY code) FROM languages) "
            + "|| (SELECT string_agg(id::text || revision || draft_updated_at::text, ',' ORDER BY id) FROM pages) "
            + "|| (SELECT string_agg(id::text || coalesce(updated_at::text, ''), ',' ORDER BY id) FROM media) "
            + "|| (SELECT count(*)::text FROM page_versions) || (SELECT revision::text FROM globals) "
            + "|| (SELECT string_agg(id::text || updated_at::text, ',' ORDER BY id) FROM contact_email_templates)");

    private static Task<T> Scalar<T>(string database, string sql) => DatabaseRunner.ScalarAsync<T>(database, sql);
}
