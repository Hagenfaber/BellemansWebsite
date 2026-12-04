using AwesomeAssertions;
using Brickhouse.Admin.Bff.Security;

namespace Brickhouse.Admin.Bff.Tests;

public class LocalReturnUrlTests
{
    [Theory]
    [InlineData("/", "/")]
    [InlineData("/content/home?page=2#top", "/content/home?page=2#top")]
    [InlineData(null, "/")]
    [InlineData("", "/")]
    [InlineData("content", "/")]
    [InlineData("https://evil.test", "/")]
    [InlineData("//evil.test", "/")]
    [InlineData("/\\evil.test", "/")]
    [InlineData("/content\r\nSet-Cookie: x=y", "/")]
    public void Sanitize_keeps_local_paths_only(string? returnUrl, string expected)
    {
        LocalReturnUrl.Sanitize(returnUrl).Should().Be(expected);
    }
}
