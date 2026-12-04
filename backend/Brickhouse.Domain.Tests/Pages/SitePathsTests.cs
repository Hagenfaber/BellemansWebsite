using AwesomeAssertions;
using Brickhouse.Domain.Pages;
using Shared.Domain;

namespace Brickhouse.Domain.Tests.Pages;

public class SitePathsTests
{
    [Theory]
    [InlineData("nl", "", "/")]
    [InlineData("nl", "over", "/over")]
    [InlineData("en", "", "/en")]
    [InlineData("en", "about", "/en/about")]
    public void For_PrefixesEveryLanguageButTheDefault(string language, string slug, string path)
    {
        SitePaths.For(language, slug, "nl").Should().Be(path);
    }

    [Theory]
    [InlineData("/over", "/over")]
    [InlineData("/Over/", "/over")]
    [InlineData("over", "/over")]
    [InlineData("  /over  ", "/over")]
    [InlineData("//en///over//", "/en/over")]
    [InlineData("/over?utm=1#top", "/over")]
    [InlineData("/over#top", "/over")]
    [InlineData("https://example.com/Over/?x=1", "/over")]
    [InlineData("http://example.com", "/")]
    [InlineData("/", "/")]
    [InlineData("///", "/")]
    [InlineData("?q=1", "/")]
    public void Normalize_GivesTheCanonicalPath(string path, string canonical)
    {
        var (result, normalized) = SitePaths.Normalize(path, ValidationKeys.Redirect.FromPathInvalid);

        result.IsSuccessful.Should().BeTrue();
        normalized.Should().Be(canonical);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("/over ons")]
    [InlineData("/over\tons")]
    [InlineData("/over\u0001")]
    public void Normalize_BlankOrWithWhitespaceOrControlCharacters_FailsWithTheGivenKey(string? path)
    {
        var (result, _) = SitePaths.Normalize(path, ValidationKeys.Redirect.ToPathInvalid);

        result.HasError(ValidationKeys.Redirect.ToPathInvalid).Should().BeTrue();
    }

    [Fact]
    public void Normalize_OverTheMaximumLength_Fails()
    {
        var (result, _) = SitePaths.Normalize("/" + new string('a', SitePaths.MaxLength), ValidationKeys.Redirect.FromPathInvalid);

        result.HasError(ValidationKeys.Redirect.FromPathInvalid).Should().BeTrue();
    }

    [Fact]
    public void Normalize_AtTheMaximumLength_Succeeds()
    {
        var (result, _) = SitePaths.Normalize("/" + new string('a', SitePaths.MaxLength - 1), ValidationKeys.Redirect.FromPathInvalid);

        result.IsSuccessful.Should().BeTrue();
    }

    [Theory]
    [InlineData("/", new string[0])]
    [InlineData("/over", new[] { "over" })]
    [InlineData("/en/about", new[] { "en", "about" })]
    public void Segments_AreTheNonEmptyParts(string path, string[] segments)
    {
        SitePaths.Segments(path).Should().Equal(segments);
    }
}
