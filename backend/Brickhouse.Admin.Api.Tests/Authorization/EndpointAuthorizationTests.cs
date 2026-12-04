using System.Net;
using System.Net.Http.Json;
using System.Reflection;
using AwesomeAssertions;
using Brickhouse.Admin.Api.Authentication;
using Brickhouse.Admin.Api.Controllers.Languages;
using Brickhouse.Admin.Api.Tests.Infrastructure;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Brickhouse.Admin.Api.Tests.Authorization;

public class EndpointAuthorizationTests(AdminApiFixture fixture) : IClassFixture<AdminApiFixture>
{
    private const string Page = "/api/pages/0190d000-0000-7000-8000-000000000002";
    private const string Media = "/api/media/0190d000-0000-7000-8000-00000000a001";
    private const string Redirect = "/api/redirects/0190d000-0000-7000-8000-0000000000ff";

    public static TheoryData<string, string> AllEndpoints => new()
    {
        { "GET", "/api/me" },
        { "GET", "/api/languages" },
        { "POST", "/api/languages" },
        { "PUT", "/api/languages/en" },
        { "PUT", "/api/languages/en/default" },
        { "DELETE", "/api/languages/en" },
        { "GET", "/api/content-model" },
        { "GET", "/api/pages" },
        { "POST", "/api/pages" },
        { "PUT", "/api/pages/order" },
        { "GET", Page },
        { "DELETE", Page },
        { "POST", $"{Page}/duplicate" },
        { "PUT", $"{Page}/draft" },
        { "POST", $"{Page}/publish" },
        { "POST", $"{Page}/discard" },
        { "PUT", $"{Page}/schedule" },
        { "GET", $"{Page}/versions" },
        { "GET", $"{Page}/versions/1" },
        { "POST", $"{Page}/versions/1/restore" },
        { "GET", "/api/globals" },
        { "PUT", "/api/globals/draft" },
        { "POST", "/api/globals/publish" },
        { "POST", "/api/globals/discard" },
        { "GET", "/api/globals/versions" },
        { "GET", "/api/globals/versions/1" },
        { "POST", "/api/globals/versions/1/restore" },
        { "GET", "/api/media" },
        { "POST", "/api/media" },
        { "GET", Media },
        { "PUT", Media },
        { "DELETE", Media },
        { "GET", "/api/redirects" },
        { "POST", "/api/redirects" },
        { "PUT", Redirect },
        { "DELETE", Redirect },
        { "POST", "/api/preview-tokens" },
        { "GET", "/api/features" },
        { "POST", "/api/translations" },
        { "GET", "/api/activity" },
        { "GET", "/api/export" },
    };

    /// <summary>What only a content admin may do: languages, redirects, deleting pages and exporting.</summary>
    public static TheoryData<string, string> AdminOnly => new()
    {
        { "POST", "/api/languages" },
        { "PUT", "/api/languages/en" },
        { "PUT", "/api/languages/en/default" },
        { "DELETE", "/api/languages/en" },
        { "DELETE", Page },
        { "GET", "/api/redirects" },
        { "POST", "/api/redirects" },
        { "PUT", Redirect },
        { "DELETE", Redirect },
        { "GET", "/api/export" },
    };

    [Theory]
    [MemberData(nameof(AllEndpoints))]
    public async Task Every_endpoint_without_a_token_is_401(string method, string path)
    {
        var response = await fixture.CreateClient(null).SendAsync(Request(method, path));

        response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Theory]
    [MemberData(nameof(AllEndpoints))]
    public async Task Every_endpoint_for_a_user_without_a_content_role_is_403(string method, string path)
    {
        var response = await fixture.CreateClient(TestUser.NoRole).SendAsync(Request(method, path));

        response.StatusCode.Should().Be(HttpStatusCode.Forbidden);
    }

    [Theory]
    [MemberData(nameof(AdminOnly))]
    public async Task Admin_only_endpoints_for_an_editor_are_403(string method, string path)
    {
        var response = await fixture.CreateClient(TestUser.Editor).SendAsync(Request(method, path));

        response.StatusCode.Should().Be(HttpStatusCode.Forbidden);
    }

    [Theory]
    [InlineData("/api/me")]
    [InlineData("/api/languages")]
    [InlineData("/api/pages")]
    [InlineData("/api/globals")]
    [InlineData("/api/media")]
    [InlineData("/api/activity")]
    [InlineData("/api/content-model")]
    public async Task Reads_are_open_to_either_content_role(string path)
    {
        var editor = await fixture.CreateClient(TestUser.Editor).GetAsync(path);
        var adminOnly = await fixture.CreateClient(TestUser.AdminOnly).GetAsync(path);

        editor.StatusCode.Should().Be(HttpStatusCode.OK);
        adminOnly.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Health_is_anonymous()
    {
        var response = await fixture.CreateClient(null).GetAsync("/health");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        (await response.ReadJsonAsync()).GetProperty("checks").GetProperty("postgresql").GetProperty("status")
            .GetString().Should().Be("Healthy");
    }

    [Fact]
    public async Task OpenApi_is_not_published_outside_Development()
    {
        var response = await fixture.CreateClient(TestUser.Admin).GetAsync("/openapi/v1.json");

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public void Every_action_names_a_content_policy()
    {
        var actions = typeof(Program).Assembly.GetTypes()
            .Where(type => typeof(ControllerBase).IsAssignableFrom(type))
            .SelectMany(type => type.GetMethods(BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly))
            .ToList();

        actions.Should().NotBeEmpty().And.OnlyContain(action => action.GetCustomAttributes<AuthorizeAttribute>()
            .Any(attribute => attribute.Policy == AdminPolicies.ContentEditor || attribute.Policy == AdminPolicies.ContentAdmin));
    }

    [Theory]
    [InlineData(nameof(LanguagesController.Create))]
    [InlineData(nameof(LanguagesController.Update))]
    [InlineData(nameof(LanguagesController.SetDefault))]
    [InlineData(nameof(LanguagesController.Delete))]
    public void Language_writes_require_the_admin_policy(string action)
    {
        var attributes = typeof(LanguagesController).GetMethod(action)!.GetCustomAttributes<AuthorizeAttribute>();

        attributes.Should().Contain(attribute => attribute.Policy == AdminPolicies.ContentAdmin);
    }

    private static HttpRequestMessage Request(string method, string path) =>
        new(new HttpMethod(method), path) { Content = JsonContent.Create(new { }) };
}
