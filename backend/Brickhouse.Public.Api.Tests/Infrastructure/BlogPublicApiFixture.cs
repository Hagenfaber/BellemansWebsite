using Brickhouse.Testing;

namespace Brickhouse.Public.Api.Tests.Infrastructure;

/// <summary>The host over the test site's blog bundle (<see cref="TestSite.BlogSeedPath"/>).</summary>
public sealed class BlogPublicApiFixture : PublicApiFixture
{
    protected override string SeedPath => TestSite.BlogSeedPath;
}
