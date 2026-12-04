using System.Net;
using AwesomeAssertions;
using Brickhouse.Admin.Api.Tests.Infrastructure;

namespace Brickhouse.Admin.Api.Tests.Authorization;

public class CurrentUserEndpointTests(AdminApiFixture fixture) : IClassFixture<AdminApiFixture>
{
    [Fact]
    public async Task Me_reports_the_tokens_subject_name_email_and_content_roles()
    {
        var client = fixture.CreateClient(new TestUser("Ada Admin", "content-admin", "content-editor", "offline_access"));

        var response = await client.GetAsync("/api/me");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var me = await response.ReadJsonAsync();
        me.GetProperty("subject").GetString().Should().Be("sub-Ada Admin");
        me.GetProperty("name").GetString().Should().Be("Ada Admin");
        me.GetProperty("email").GetString().Should().Be("ada.admin@example.test");
        me.GetProperty("roles").EnumerateArray().Select(role => role.GetString())
            .Should().BeEquivalentTo("content-editor", "content-admin");
    }
}
