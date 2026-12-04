using System.Net;
using AwesomeAssertions;
using Brickhouse.Public.Api.Tests.Infrastructure;

namespace Brickhouse.Public.Api.Tests;

/// <summary>The read-only host must not register a service it cannot build (such as media storage).</summary>
public class DevelopmentHostTests(DevelopmentPublicApiFixture fixture) : IClassFixture<DevelopmentPublicApiFixture>
{
    [Fact]
    public async Task The_host_builds_with_every_registration_validated()
    {
        var response = await fixture.CreateClient().GetAsync("/health");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
    }
}
