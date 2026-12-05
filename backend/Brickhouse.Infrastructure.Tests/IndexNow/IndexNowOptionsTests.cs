using AwesomeAssertions;
using Brickhouse.Infrastructure.IndexNow;

namespace Brickhouse.Infrastructure.Tests.IndexNow;

public class IndexNowOptionsTests
{
    [Fact]
    public void Defaults_AreOffWithTheSharedEndpointAndTheDocumentedValues()
    {
        var options = new IndexNowOptions();

        options.Enabled.Should().BeFalse();
        options.Endpoint.Should().Be("https://api.indexnow.org/indexnow");
        options.KeyPath.Should().Be("/indexnow-key.txt");
        options.BatchDelay.Should().Be(TimeSpan.FromSeconds(10));
    }

    [Fact]
    public void DerivedValues_ComeFromTheSiteUrl()
    {
        var options = new IndexNowOptions { SiteUrl = "https://www.example.be" };

        options.Host.Should().Be("www.example.be");
        options.KeyLocation.Should().Be("https://www.example.be/indexnow-key.txt");
        options.UrlOf("/").Should().Be("https://www.example.be/");
        options.UrlOf("/en/about").Should().Be("https://www.example.be/en/about");
    }

    [Fact]
    public void Validator_Disabled_AcceptsAnything()
    {
        var options = new IndexNowOptions { Key = "x", SiteUrl = "nope", Endpoint = "http://plain", KeyPath = "", BatchDelay = TimeSpan.FromSeconds(-1) };

        new IndexNowOptionsValidator().Validate(null, options).Succeeded.Should().BeTrue();
    }

    [Theory]
    [InlineData("0123abcd")]
    [InlineData("4f9e2a7c1b3d5e6f8a0b2c4d6e8f0a1b")]
    [InlineData("site-key-With-Capitals")]
    public void Validator_EnabledWithWorkableSettings_Succeeds(string key)
    {
        new IndexNowOptionsValidator().Validate(null, Enabled(key, "https://example.be")).Succeeded.Should().BeTrue();
    }

    [Theory]
    [InlineData("short")]
    [InlineData("has spaces in it")]
    [InlineData("under_score_key")]
    [InlineData("")]
    public void Validator_EnabledWithAnInvalidKey_Fails(string key)
    {
        new IndexNowOptionsValidator().Validate(null, Enabled(key, "https://example.be")).Failures
            .Should().ContainSingle().Which.Should().Contain("IndexNow:Key");
    }

    [Fact]
    public void Validator_KeyLongerThan128Characters_Fails()
    {
        new IndexNowOptionsValidator().Validate(null, Enabled(new string('a', 129), "https://example.be")).Failed.Should().BeTrue();
    }

    [Theory]
    [InlineData("https://example.be/")]
    [InlineData("example.be")]
    [InlineData("ftp://example.be")]
    [InlineData("https://example.be?x=1")]
    [InlineData("")]
    public void Validator_EnabledWithAnUnusableSiteUrl_Fails(string siteUrl)
    {
        new IndexNowOptionsValidator().Validate(null, Enabled("0123abcd", siteUrl)).Failures
            .Should().ContainSingle().Which.Should().Contain("IndexNow:SiteUrl");
    }

    [Fact]
    public void Validator_EnabledWithUnworkableValues_FailsNamingEachSetting()
    {
        var options = Enabled("0123abcd", "https://example.be");
        options.Endpoint = "http://api.indexnow.org/indexnow";
        options.KeyPath = "indexnow-key.txt";
        options.BatchDelay = TimeSpan.FromSeconds(-1);

        new IndexNowOptionsValidator().Validate(null, options).Failures.Should().SatisfyRespectively(
            failure => failure.Should().Contain("IndexNow:Endpoint"),
            failure => failure.Should().Contain("IndexNow:KeyPath"),
            failure => failure.Should().Contain("IndexNow:BatchDelay"));
    }

    private static IndexNowOptions Enabled(string key, string siteUrl) => new() { Enabled = true, Key = key, SiteUrl = siteUrl };
}
