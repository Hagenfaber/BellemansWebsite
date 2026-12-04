using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using AwesomeAssertions;
using Brickhouse.Admin.Bff.Security;
using Brickhouse.Admin.Bff.Tests.Infrastructure;

namespace Brickhouse.Admin.Bff.Tests;

public sealed class ApiProxyTests : IAsyncDisposable
{
    private readonly BffFactory _factory = new();

    public static TheoryData<string> UnsafeMethods => ["POST", "PUT", "PATCH", "DELETE"];

    [Theory]
    [InlineData("GET")]
    [InlineData("PUT")]
    public async Task Api_without_a_session_is_401_and_not_proxied(string method)
    {
        var request = new HttpRequestMessage(new HttpMethod(method), "/api/languages");
        request.Headers.Add(CsrfHeaderMiddleware.HeaderName, CsrfHeaderMiddleware.HeaderValue);

        var response = await _factory.CreateBrowser().SendAsync(request);

        response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        _factory.Upstream.Requests.Should().BeEmpty();
    }

    [Theory]
    [MemberData(nameof(UnsafeMethods))]
    public async Task An_unsafe_method_without_the_csrf_header_is_403_and_not_proxied(string method)
    {
        var browser = await _factory.CreateSignedInBrowserAsync();

        var response = await browser.SendAsync(new HttpRequestMessage(new HttpMethod(method), "/api/content/home.title/translations/nl")
        {
            Content = JsonContent.Create(new { value = "x" }),
        });

        response.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        response.Content.Headers.ContentType!.MediaType.Should().Be("application/problem+json");
        _factory.Upstream.Requests.Should().BeEmpty();
    }

    [Fact]
    public async Task A_wrong_csrf_header_value_is_403()
    {
        var browser = await _factory.CreateSignedInBrowserAsync();
        var request = new HttpRequestMessage(HttpMethod.Delete, "/api/languages/en");
        request.Headers.Add(CsrfHeaderMiddleware.HeaderName, "yes");

        var response = await browser.SendAsync(request);

        response.StatusCode.Should().Be(HttpStatusCode.Forbidden);
    }

    [Fact]
    public async Task An_unsafe_method_with_the_csrf_header_is_proxied_with_the_access_token_and_without_the_cookie()
    {
        var browser = await _factory.CreateSignedInBrowserAsync();
        var request = new HttpRequestMessage(HttpMethod.Put, "/api/content/home.hero.title/translations/nl?trace=1")
        {
            Content = JsonContent.Create(new { value = "Bouw je voorsprong" }),
        };
        request.Headers.Add(CsrfHeaderMiddleware.HeaderName, CsrfHeaderMiddleware.HeaderValue);

        var response = await browser.SendAsync(request);

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var proxied = _factory.Upstream.Requests.Should().ContainSingle().Subject;
        proxied.Method.Should().Be(HttpMethod.Put);
        proxied.Uri.PathAndQuery.Should().Be("/api/content/home.hero.title/translations/nl?trace=1");
        proxied.Headers["Authorization"].Should().Be($"Bearer {BffFactory.AccessToken}");
        proxied.Headers.Should().NotContainKey("Cookie");
        proxied.Body.Should().Contain("Bouw je voorsprong");
    }

    [Fact]
    public async Task A_safe_method_needs_no_csrf_header_and_a_browser_supplied_token_is_replaced()
    {
        var browser = await _factory.CreateSignedInBrowserAsync();
        var request = new HttpRequestMessage(HttpMethod.Get, "/api/me");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", "forged");

        var response = await browser.SendAsync(request);

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        _factory.Upstream.Requests.Should().ContainSingle()
            .Which.Headers["Authorization"].Should().Be($"Bearer {BffFactory.AccessToken}");
    }

    public ValueTask DisposeAsync() => _factory.DisposeAsync();
}
