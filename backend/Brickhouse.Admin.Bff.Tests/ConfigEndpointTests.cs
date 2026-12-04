using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Brickhouse.Admin.Bff.Tests.Infrastructure;

namespace Brickhouse.Admin.Bff.Tests;

public sealed class ConfigEndpointTests : IAsyncDisposable
{
    private readonly BffFactory _factory = new();

    [Fact]
    public async Task Config_is_anonymous_and_reports_the_configured_website()
    {
        var response = await _factory.CreateBrowser().GetAsync("/bff/config");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var config = await response.Content.ReadFromJsonAsync<JsonElement>();
        config.GetProperty("websiteUrl").GetString().Should().Be(BffFactory.WebsiteUrl);
    }

    public ValueTask DisposeAsync() => _factory.DisposeAsync();
}
