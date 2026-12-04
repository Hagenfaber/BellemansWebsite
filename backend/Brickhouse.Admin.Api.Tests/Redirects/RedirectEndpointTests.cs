using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Brickhouse.Admin.Api.Tests.Infrastructure;

namespace Brickhouse.Admin.Api.Tests.Redirects;

/// <summary>The redirect manager. Each test uses its own paths.</summary>
public class RedirectEndpointTests(AdminApiFixture fixture) : IClassFixture<AdminApiFixture>
{
    private HttpClient Admin => fixture.CreateClient(TestUser.Admin);

    [Fact]
    public async Task Create_normalises_the_paths()
    {
        var response = await Admin.PostAsJsonAsync("/api/redirects", new { fromPath = "/Oude-Pagina/?x=1", toPath = "https://example.com/over/", statusCode = 302 });

        response.StatusCode.Should().Be(HttpStatusCode.Created);
        var redirect = await response.ReadJsonAsync();
        redirect.GetProperty("fromPath").GetString().Should().Be("/oude-pagina");
        redirect.GetProperty("toPath").GetString().Should().Be("/over");
        redirect.GetProperty("statusCode").GetInt32().Should().Be(302);
        redirect.GetProperty("automatic").GetBoolean().Should().BeFalse();
        redirect.GetProperty("hitCount").GetInt64().Should().Be(0);
    }

    [Fact]
    public async Task A_duplicate_from_path_is_a_409()
    {
        await Admin.PostAsJsonAsync("/api/redirects", new { fromPath = "/dubbel", toPath = "/over", statusCode = 301 });

        var response = await Admin.PostAsJsonAsync("/api/redirects", new { fromPath = "/dubbel", toPath = "/", statusCode = 301 });

        response.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await response.ReadJsonAsync()).ValidationKeys().Should().Equal("Redirect.AlreadyExists");
    }

    [Theory]
    [InlineData("/over", "/elders", 301, "Redirect.FromPathIsLivePage")]
    [InlineData("/en/about", "/elders", 301, "Redirect.FromPathIsLivePage")]
    [InlineData("/zelf", "/zelf/", 301, "Redirect.PointsToItself")]
    [InlineData("/x", "/y", 307, "Redirect.StatusCodeInvalid")]
    [InlineData(" ", "/y", 301, "Redirect.FromPathInvalid")]
    public async Task Invalid_redirects_are_validation_problems(string fromPath, string toPath, int statusCode, string key)
    {
        var response = await Admin.PostAsJsonAsync("/api/redirects", new { fromPath, toPath, statusCode });

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await response.ReadJsonAsync()).ValidationKeys().Should().Contain(key);
    }

    [Fact]
    public async Task A_loop_is_refused()
    {
        await Admin.PostAsJsonAsync("/api/redirects", new { fromPath = "/lus-a", toPath = "/lus-b", statusCode = 301 });
        await Admin.PostAsJsonAsync("/api/redirects", new { fromPath = "/lus-b", toPath = "/lus-c", statusCode = 301 });

        var response = await Admin.PostAsJsonAsync("/api/redirects", new { fromPath = "/lus-c", toPath = "/lus-a", statusCode = 301 });

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await response.ReadJsonAsync()).ValidationKeys().Should().Equal("Redirect.CreatesLoop");
    }

    [Fact]
    public async Task Update_and_delete()
    {
        var created = await (await Admin.PostAsJsonAsync("/api/redirects", new { fromPath = "/wijzig", toPath = "/over", statusCode = 301 })).ReadJsonAsync();
        var id = created.GetProperty("id").GetGuid();

        var updated = await Admin.PutAsJsonAsync($"/api/redirects/{id}", new { fromPath = "/wijzig", toPath = "/", statusCode = 302 });
        var deleted = await Admin.DeleteAsync($"/api/redirects/{id}");
        var again = await Admin.DeleteAsync($"/api/redirects/{id}");
        var unknown = await Admin.PutAsJsonAsync($"/api/redirects/{id}", new { fromPath = "/a", toPath = "/b", statusCode = 301 });

        updated.StatusCode.Should().Be(HttpStatusCode.OK);
        (await updated.ReadJsonAsync()).GetProperty("toPath").GetString().Should().Be("/");
        deleted.StatusCode.Should().Be(HttpStatusCode.NoContent);
        again.StatusCode.Should().Be(HttpStatusCode.NotFound);
        unknown.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }
}
