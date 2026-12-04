using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Brickhouse.Admin.Bff.Authentication;
using Brickhouse.Admin.Bff.Tests.Infrastructure;

namespace Brickhouse.Admin.Bff.Tests;

public sealed class SessionEndpointTests : IAsyncDisposable
{
    private readonly BffFactory _factory = new();

    [Fact]
    public async Task Session_without_a_cookie_is_401()
    {
        var response = await _factory.CreateBrowser().GetAsync("/bff/session");

        response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Session_with_a_cookie_reports_name_email_and_roles()
    {
        var browser = await _factory.CreateSignedInBrowserAsync();

        var response = await browser.GetAsync("/bff/session");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var session = await response.Content.ReadFromJsonAsync<JsonElement>();
        session.GetProperty("name").GetString().Should().Be("Ada Admin");
        session.GetProperty("email").GetString().Should().Be("ada@example.test");
        session.GetProperty("roles").EnumerateArray().Select(role => role.GetString())
            .Should().Equal("content-editor", "content-admin");
    }

    [Fact]
    public async Task The_session_cookie_is_HttpOnly_Lax_and_Secure_outside_Development()
    {
        var response = await _factory.CreateBrowser().GetAsync($"{BffFactory.SignInPath}?expiresIn=300");

        var cookie = response.Headers.GetValues("Set-Cookie")
            .Single(header => header.StartsWith(BffAuthenticationInstaller.SessionCookieName, StringComparison.Ordinal));
        cookie.Should().Contain("httponly").And.Contain("samesite=lax").And.Contain("secure");
    }

    [Fact]
    public async Task Health_is_anonymous_and_reports_the_admin_api()
    {
        var response = await _factory.CreateBrowser().GetAsync("/health");

        response.StatusCode.Should().NotBe(HttpStatusCode.Unauthorized);
        var health = await response.Content.ReadFromJsonAsync<JsonElement>();
        health.GetProperty("checks").TryGetProperty("admin-api", out _).Should().BeTrue();
    }

    [Fact]
    public async Task Outside_Development_other_paths_fall_through_to_the_spa_anonymously()
    {
        var response = await _factory.CreateBrowser().GetAsync("/content/home");

        response.StatusCode.Should().Be(HttpStatusCode.NotFound, "the test host has no built SPA in wwwroot");
    }

    public ValueTask DisposeAsync() => _factory.DisposeAsync();
}
