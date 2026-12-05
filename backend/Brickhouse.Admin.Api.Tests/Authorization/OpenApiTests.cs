using System.Net;
using AwesomeAssertions;
using Brickhouse.Admin.Api.Tests.Infrastructure;

namespace Brickhouse.Admin.Api.Tests.Authorization;

public class OpenApiTests(DevelopmentAdminApiFixture fixture) : IClassFixture<DevelopmentAdminApiFixture>
{
    [Fact]
    public async Task OpenApi_is_anonymous_in_Development_and_describes_every_route()
    {
        var response = await fixture.CreateClient(null).GetAsync("/openapi/v1.json");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var paths = (await response.ReadJsonAsync()).GetProperty("paths");
        paths.TryGetProperty("/api/me", out _).Should().BeTrue();
        paths.TryGetProperty("/api/languages/{code}/default", out _).Should().BeTrue();
        paths.TryGetProperty("/api/pages/{id}/draft", out _).Should().BeTrue();
        paths.TryGetProperty("/api/media/{id}", out _).Should().BeTrue();
        paths.TryGetProperty("/api/redirects", out _).Should().BeTrue();
    }

    [Fact]
    public async Task OpenApi_describes_the_focus_keyphrase_of_a_page_language()
    {
        var document = await (await fixture.CreateClient(null).GetAsync("/openapi/v1.json")).ReadJsonAsync();

        document.GetProperty("components").GetProperty("schemas").GetProperty("PageLocalization")
            .GetProperty("properties").TryGetProperty("focusKeyphrase", out _).Should().BeTrue();
    }
}
