using System.Net;
using AwesomeAssertions;
using Brickhouse.Admin.Bff.Authentication;
using Brickhouse.Admin.Bff.Tests.Infrastructure;
using Microsoft.AspNetCore.WebUtilities;

namespace Brickhouse.Admin.Bff.Tests;

public sealed class LoginLogoutTests : IAsyncDisposable
{
    private readonly BffFactory _factory = new();

    [Fact]
    public async Task Login_starts_the_code_flow_with_pkce_at_the_identity_provider()
    {
        var response = await _factory.CreateBrowser().GetAsync("/bff/login?returnUrl=/content/home");

        response.StatusCode.Should().Be(HttpStatusCode.Redirect);
        var location = response.Headers.Location!;
        location.GetLeftPart(UriPartial.Path).Should().Be(BffFactory.AuthorizationEndpoint);
        var query = QueryHelpers.ParseQuery(location.Query);
        query["client_id"].ToString().Should().Be(BffFactory.ClientId);
        query["response_type"].ToString().Should().Be("code");
        query.TryGetValue("response_mode", out var responseMode);
        responseMode.ToString().Should().NotBe("form_post", "the callback must be a top-level GET for the Lax cookies");
        query["code_challenge_method"].ToString().Should().Be("S256");
        query["redirect_uri"].ToString().Should().Be("https://localhost/signin-oidc");
        query["scope"].ToString().Split(' ').Should().Contain(["openid", "profile", "email"]);
        ReturnUrlIn(location).Should().Be("/content/home");
    }

    [Theory]
    [InlineData("https://evil.test/phish")]
    [InlineData("//evil.test")]
    [InlineData("/\\evil.test")]
    [InlineData("javascript:alert(1)")]
    [InlineData("")]
    public async Task Login_only_ever_returns_to_a_local_path(string returnUrl)
    {
        var response = await _factory.CreateBrowser().GetAsync($"/bff/login?returnUrl={Uri.EscapeDataString(returnUrl)}");

        ReturnUrlIn(response.Headers.Location!).Should().Be("/");
    }

    [Theory]
    [InlineData("/content/home", "/content/home")]
    [InlineData("//evil.test", "/")]
    public async Task Login_with_a_session_redirects_straight_to_the_local_return_url(string returnUrl, string expected)
    {
        var browser = await _factory.CreateSignedInBrowserAsync();

        var response = await browser.GetAsync($"/bff/login?returnUrl={Uri.EscapeDataString(returnUrl)}");

        response.StatusCode.Should().Be(HttpStatusCode.Redirect);
        response.Headers.Location!.OriginalString.Should().Be(expected);
    }

    [Fact]
    public async Task Logout_ends_the_local_session_and_the_identity_provider_session()
    {
        var browser = await _factory.CreateSignedInBrowserAsync();

        var response = await browser.PostAsync("/bff/logout", new FormUrlEncodedContent([]));

        response.StatusCode.Should().Be(HttpStatusCode.Redirect);
        var location = response.Headers.Location!;
        location.GetLeftPart(UriPartial.Path).Should().Be(BffFactory.EndSessionEndpoint);
        var query = QueryHelpers.ParseQuery(location.Query);
        query["id_token_hint"].ToString().Should().Be(BffFactory.IdToken);
        query["post_logout_redirect_uri"].ToString().Should().Be("https://localhost/signout-callback-oidc");
        response.Headers.GetValues("Set-Cookie")
            .Should().Contain(cookie => cookie.StartsWith(BffAuthenticationInstaller.SessionCookieName + "=;", StringComparison.Ordinal));

        (await browser.GetAsync("/bff/session")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Logout_without_a_session_returns_home()
    {
        var response = await _factory.CreateBrowser().PostAsync("/bff/logout", new FormUrlEncodedContent([]));

        response.StatusCode.Should().Be(HttpStatusCode.Redirect);
        response.Headers.Location!.OriginalString.Should().Be("/");
    }

    private string? ReturnUrlIn(Uri authorizationRequest)
    {
        var state = QueryHelpers.ParseQuery(authorizationRequest.Query)["state"].ToString();
        return _factory.OidcOptions().StateDataFormat.Unprotect(state)!.RedirectUri;
    }

    public ValueTask DisposeAsync() => _factory.DisposeAsync();
}
