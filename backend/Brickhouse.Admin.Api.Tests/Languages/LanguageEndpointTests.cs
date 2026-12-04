using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Brickhouse.Admin.Api.Tests.Infrastructure;
using Brickhouse.Testing;

namespace Brickhouse.Admin.Api.Tests.Languages;

/// <summary>Language management. Each test uses its own language code, so they share one database safely.</summary>
public class LanguageEndpointTests(AdminApiFixture fixture) : IClassFixture<AdminApiFixture>
{
    private HttpClient Admin => fixture.CreateClient(TestUser.Admin);

    [Fact]
    public async Task List_shows_the_default_first_with_translation_progress()
    {
        var response = await fixture.CreateClient(TestUser.Editor).GetAsync("/api/languages");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var languages = await response.ReadJsonAsync();
        var dutch = languages[0];
        dutch.GetProperty("code").GetString().Should().Be("nl");
        dutch.GetProperty("name").GetString().Should().Be("Nederlands");
        dutch.GetProperty("isDefault").GetBoolean().Should().BeTrue();
        dutch.GetProperty("isPublished").GetBoolean().Should().BeTrue();
        dutch.GetProperty("translatedCount").GetInt32().Should().Be(3);
        dutch.GetProperty("totalCount").GetInt32().Should().Be(3);

        var english = languages.Single("code", "en");
        english.GetProperty("isPublished").GetBoolean().Should().BeTrue();
        english.GetProperty("translatedCount").GetInt32().Should().Be(2);
        languages.Single("code", "fr").GetProperty("translatedCount").GetInt32().Should().Be(0);
    }

    [Fact]
    public async Task Create_adds_an_unpublished_language()
    {
        var response = await Admin.PostAsJsonAsync("/api/languages", new { code = "de", name = "Deutsch" });

        response.StatusCode.Should().Be(HttpStatusCode.Created);
        var created = await response.ReadJsonAsync();
        created.GetProperty("code").GetString().Should().Be("de");
        created.GetProperty("isDefault").GetBoolean().Should().BeFalse();
        created.GetProperty("isPublished").GetBoolean().Should().BeFalse();
        created.GetProperty("translatedCount").GetInt32().Should().Be(0);
        created.GetProperty("totalCount").GetInt32().Should().Be(3);
        (await DatabaseRunner.ScalarAsync<long>(fixture.ConnectionString, "SELECT count(*) FROM languages WHERE code = 'de'"))
            .Should().Be(1);
    }

    [Fact]
    public async Task Create_with_a_malformed_code_is_a_validation_problem_on_the_code_field()
    {
        var response = await Admin.PostAsJsonAsync("/api/languages", new { code = "Deutsch", name = "Deutsch" });

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        var problem = await response.ReadJsonAsync();
        problem.GetProperty("status").GetInt32().Should().Be(400);
        problem.GetProperty("errors").GetProperty("code")[0].GetString().Should().Contain("not a valid language code");
        problem.ValidationKeys().Should().Equal("Language.CodeInvalid");
    }

    [Fact]
    public async Task Create_without_a_name_is_a_validation_problem()
    {
        var response = await Admin.PostAsJsonAsync("/api/languages", new { code = "es", name = "" });

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await response.ReadJsonAsync()).TryGetProperty("errors", out _).Should().BeTrue();
    }

    [Fact]
    public async Task Create_with_an_existing_code_is_a_409()
    {
        var response = await Admin.PostAsJsonAsync("/api/languages", new { code = "nl", name = "Nederlands" });

        response.StatusCode.Should().Be(HttpStatusCode.Conflict);
        var problem = await response.ReadJsonAsync();
        problem.GetProperty("status").GetInt32().Should().Be(409);
        problem.ValidationKeys().Should().Equal("Language.AlreadyExists");
    }

    [Fact]
    public async Task Update_renames_and_publishes()
    {
        await Admin.PostAsJsonAsync("/api/languages", new { code = "pt", name = "Portugees" });

        var response = await Admin.PutAsJsonAsync("/api/languages/pt", new { name = "Português", isPublished = true });

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var updated = await response.ReadJsonAsync();
        updated.GetProperty("name").GetString().Should().Be("Português");
        updated.GetProperty("isPublished").GetBoolean().Should().BeTrue();
    }

    [Fact]
    public async Task Update_of_an_unknown_language_is_a_404()
    {
        var response = await Admin.PutAsJsonAsync("/api/languages/xx", new { name = "Onbekend", isPublished = true });

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await response.ReadJsonAsync()).ValidationKeys().Should().Equal("Language.NotFound");
    }

    [Fact]
    public async Task Unpublishing_the_default_is_refused_and_rolls_back_the_rename()
    {
        var response = await Admin.PutAsJsonAsync("/api/languages/nl", new { name = "Hernoemd", isPublished = false });

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        var problem = await response.ReadJsonAsync();
        problem.GetProperty("errors").GetProperty("isPublished").GetArrayLength().Should().Be(1);
        problem.ValidationKeys().Should().Equal("Language.DefaultCannotBeUnpublished");
        (await DatabaseRunner.ScalarAsync<string>(fixture.ConnectionString, "SELECT name FROM languages WHERE code = 'nl'"))
            .Should().Be("Nederlands");
    }

    [Fact]
    public async Task Deleting_the_default_is_refused()
    {
        var response = await Admin.DeleteAsync("/api/languages/nl");

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await response.ReadJsonAsync()).ValidationKeys().Should().Equal("Language.DefaultCannotBeDeleted");
    }

    [Fact]
    public async Task Delete_removes_the_language()
    {
        await Admin.PostAsJsonAsync("/api/languages", new { code = "it", name = "Italiano" });

        var response = await Admin.DeleteAsync("/api/languages/it");

        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await DatabaseRunner.ScalarAsync<long>(fixture.ConnectionString, "SELECT count(*) FROM languages WHERE code = 'it'"))
            .Should().Be(0);
    }

    [Fact]
    public async Task Delete_of_an_unknown_language_is_a_404()
    {
        var response = await Admin.DeleteAsync("/api/languages/xx");

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }
}
