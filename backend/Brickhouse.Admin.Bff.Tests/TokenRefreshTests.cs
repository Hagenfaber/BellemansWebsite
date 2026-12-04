using System.Net;
using AwesomeAssertions;
using Brickhouse.Admin.Bff.Tests.Infrastructure;

namespace Brickhouse.Admin.Bff.Tests;

public sealed class TokenRefreshTests : IAsyncDisposable
{
    private readonly BffFactory _factory = new();

    [Fact]
    public async Task A_token_far_from_expiry_is_not_refreshed()
    {
        var browser = await _factory.CreateSignedInBrowserAsync(TimeSpan.FromMinutes(5));

        await browser.GetAsync("/api/me");

        _factory.TokenEndpointHandler.Requests.Should().BeEmpty();
        _factory.Upstream.Requests.Single().Headers["Authorization"].Should().Be($"Bearer {BffFactory.AccessToken}");
    }

    [Fact]
    public async Task A_token_about_to_expire_is_refreshed_before_the_request_is_proxied()
    {
        _factory.TokenEndpointHandler.ResponseBody =
            """{"access_token":"renewed-access-token","refresh_token":"renewed-refresh-token","expires_in":300,"token_type":"Bearer"}""";
        var browser = await _factory.CreateSignedInBrowserAsync(TimeSpan.FromSeconds(10));

        var response = await browser.GetAsync("/api/me");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var refresh = _factory.TokenEndpointHandler.Requests.Should().ContainSingle().Subject;
        refresh.Uri.ToString().Should().Be(BffFactory.TokenEndpoint);
        refresh.Body.Should().Contain("grant_type=refresh_token")
            .And.Contain($"refresh_token={BffFactory.RefreshToken}")
            .And.Contain($"client_id={BffFactory.ClientId}")
            .And.Contain("client_secret=test-secret");
        _factory.Upstream.Requests.Single().Headers["Authorization"].Should().Be("Bearer renewed-access-token");
        response.Headers.GetValues("Set-Cookie").Should().NotBeEmpty("the renewed tokens are written back into the session");

        await browser.GetAsync("/api/me");
        _factory.TokenEndpointHandler.Requests.Should().ContainSingle("the renewed token is not near expiry");
    }

    [Fact]
    public async Task A_refused_refresh_ends_the_session()
    {
        _factory.TokenEndpointHandler.StatusCode = HttpStatusCode.BadRequest;
        _factory.TokenEndpointHandler.ResponseBody = """{"error":"invalid_grant"}""";
        var browser = await _factory.CreateSignedInBrowserAsync(TimeSpan.FromSeconds(10));

        var api = await browser.GetAsync("/api/me");
        var session = await browser.GetAsync("/bff/session");

        api.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        session.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        _factory.Upstream.Requests.Should().BeEmpty();
    }

    public ValueTask DisposeAsync() => _factory.DisposeAsync();
}
