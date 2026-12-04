namespace Brickhouse.Public.Api.Tests.Infrastructure;

/// <summary>The same host in Development, where building it validates every service registration.</summary>
public sealed class DevelopmentPublicApiFixture : PublicApiFixture
{
    protected override string Environment => "Development";
}
