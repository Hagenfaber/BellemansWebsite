using System.Net;
using AwesomeAssertions;
using Brickhouse.Admin.Api.Tests.Infrastructure;
using Brickhouse.Testing;

namespace Brickhouse.Admin.Api.Tests.Languages;

/// <summary>Switching the default, in a database of its own because it changes what every other test assumes.</summary>
public class DefaultLanguageEndpointTests(AdminApiFixture fixture) : IClassFixture<AdminApiFixture>
{
    [Fact]
    public async Task SetDefault_publishes_the_new_default_and_keeps_exactly_one()
    {
        var admin = fixture.CreateClient(TestUser.Admin);

        var response = await admin.PutAsync("/api/languages/en/default", null);

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var english = await response.ReadJsonAsync();
        english.GetProperty("isDefault").GetBoolean().Should().BeTrue();
        english.GetProperty("isPublished").GetBoolean().Should().BeTrue();

        var languages = await (await admin.GetAsync("/api/languages")).ReadJsonAsync();
        languages[0].GetProperty("code").GetString().Should().Be("en");
        languages.Single("code", "nl").GetProperty("isDefault").GetBoolean().Should().BeFalse();
        (await DatabaseRunner.ScalarAsync<long>(fixture.ConnectionString, "SELECT count(*) FROM languages WHERE is_default"))
            .Should().Be(1);

        var deleteOldDefault = await admin.DeleteAsync("/api/languages/nl");
        deleteOldDefault.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    [Fact]
    public async Task SetDefault_of_an_unknown_language_is_a_404()
    {
        var response = await fixture.CreateClient(TestUser.Admin).PutAsync("/api/languages/xx/default", null);

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }
}
