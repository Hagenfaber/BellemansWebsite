using AwesomeAssertions;
using Brickhouse.Admin.Api.Tests.Infrastructure;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace Brickhouse.Admin.Api.Tests.Authorization;

/// <summary>The bearer validation the other tests replace with the test scheme, checked against the contract.</summary>
public class JwtBearerConfigurationTests(AdminApiFixture fixture) : IClassFixture<AdminApiFixture>
{
    [Fact]
    public void Tokens_are_validated_for_the_configured_realm_and_audience()
    {
        var options = fixture.Factory.Services.GetRequiredService<IOptionsMonitor<JwtBearerOptions>>()
            .Get(JwtBearerDefaults.AuthenticationScheme);

        options.Authority.Should().Be(AdminApiFactory.TestAuthority);
        options.Audience.Should().Be(AdminApiFactory.TestAudience);
        options.MapInboundClaims.Should().BeFalse();
        options.TokenValidationParameters.ValidIssuer.Should().Be(AdminApiFactory.TestAuthority);
        options.TokenValidationParameters.ValidAudience.Should().Be(AdminApiFactory.TestAudience);
        options.TokenValidationParameters.RoleClaimType.Should().Be("roles");
        options.TokenValidationParameters.NameClaimType.Should().Be("name");
    }
}
