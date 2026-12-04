using System.Buffers.Text;
using System.Security.Cryptography;
using System.Text;
using AwesomeAssertions;
using Brickhouse.Domain.Site;
using Brickhouse.Domain.Tests.Fixtures;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Time.Testing;

namespace Brickhouse.Domain.Tests.Site;

public class PreviewTokensTests
{
    private const string Key = "0123456789abcdef0123456789abcdef";
    private readonly FakeTimeProvider _time = new(new DateTimeOffset(DomainFixtures.Now));

    [Fact]
    public void Issue_GivesATokenThatExpiresInThirtyMinutes()
    {
        var token = Tokens().Issue("editor@example.com");

        token.ExpiresAt.Should().Be(DomainFixtures.Now.AddMinutes(30));
        token.Token.Split('.').Should().HaveCount(2);
        Tokens().IsValid(token.Token).Should().BeTrue();
    }

    [Fact]
    public void IsValid_JustBeforeExpiry_IsTrue()
    {
        var token = Tokens().Issue("editor").Token;

        _time.Advance(PreviewTokens.Lifetime - TimeSpan.FromSeconds(1));

        Tokens().IsValid(token).Should().BeTrue();
    }

    [Fact]
    public void IsValid_AtExpiry_IsFalse()
    {
        var token = Tokens().Issue("editor").Token;

        _time.Advance(PreviewTokens.Lifetime);

        Tokens().IsValid(token).Should().BeFalse();
    }

    [Fact]
    public void IsValid_WithAChangedPayload_IsFalse()
    {
        var signature = Tokens().Issue("editor").Token.Split('.')[1];
        var forged = Base64Url.EncodeToString("""{"sub":"editor","exp":99999999999}"""u8);

        Tokens().IsValid($"{forged}.{signature}").Should().BeFalse();
    }

    [Fact]
    public void IsValid_WithAChangedSignature_IsFalse()
    {
        var parts = Tokens().Issue("editor").Token.Split('.');
        var signature = Base64Url.DecodeFromChars(parts[1]);
        signature[0] ^= 0xFF;

        Tokens().IsValid($"{parts[0]}.{Base64Url.EncodeToString(signature)}").Should().BeFalse();
    }

    [Fact]
    public void IsValid_SignedWithAnotherKey_IsFalse()
    {
        var token = Tokens("another-key-of-at-least-32-characters").Issue("editor").Token;

        Tokens().IsValid(token).Should().BeFalse();
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("no-dot")]
    [InlineData("a.b.c")]
    [InlineData("!!!.???")]
    [InlineData("e30.")]
    [InlineData(".")]
    public void IsValid_Malformed_IsFalse(string? token)
    {
        Tokens().IsValid(token).Should().BeFalse();
    }

    [Theory]
    [InlineData("not json")]
    [InlineData("null")]
    [InlineData("""{"sub":"editor","exp":"soon"}""")]
    public void IsValid_ProperlySignedButUnreadable_IsFalse(string payload)
    {
        Tokens().IsValid(Signed(payload)).Should().BeFalse();
    }

    [Fact]
    public void IsValid_ProperlySignedReadablePayload_IsTrueUntilItsExpiry()
    {
        var expiry = new DateTimeOffset(DomainFixtures.Now).AddMinutes(1).ToUnixTimeSeconds();

        Tokens().IsValid(Signed($$"""{"sub":"editor","exp":{{expiry}}}""")).Should().BeTrue();
    }

    [Fact]
    public void Issue_WithAKeyShorterThan32Characters_Throws()
    {
        var issue = () => Tokens(new string('k', PreviewTokens.MinimumKeyLength - 1)).Issue("editor");

        issue.Should().Throw<InvalidOperationException>().WithMessage("*Preview:SigningKey*32*");
    }

    [Fact]
    public void IsValid_WithAKeyShorterThan32Characters_Throws()
    {
        var token = Tokens().Issue("editor").Token;

        var verify = () => Tokens("short").IsValid(token);

        verify.Should().Throw<InvalidOperationException>();
    }

    private PreviewTokens Tokens(string key = Key) =>
        new(Options.Create(new PreviewOptions { SigningKey = key }), _time);

    private static string Signed(string payload)
    {
        var encoded = Base64Url.EncodeToString(Encoding.UTF8.GetBytes(payload));
        var signature = HMACSHA256.HashData(Encoding.UTF8.GetBytes(Key), Encoding.ASCII.GetBytes(encoded));
        return $"{encoded}.{Base64Url.EncodeToString(signature)}";
    }
}
