using AwesomeAssertions;
using Brickhouse.Infrastructure.Contact;

namespace Brickhouse.Infrastructure.Tests.Contact;

public class GraphInlineImagesTests
{
    private static readonly string Png = Convert.ToBase64String([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A]);
    private static readonly string Jpeg = Convert.ToBase64String([0xFF, 0xD8, 0xFF, 0xE0]);

    [Fact]
    public void Extract_DataImages_BecomeCidReferencesWithInlineAttachments()
    {
        var html = $"""<img src="data:image/png;base64,{Png}" alt="logo"><IMG class='x' SRC='data:image/jpeg;base64,{Jpeg}'>""";

        var (converted, attachments) = GraphInlineImages.Extract(html);

        converted.Should().Be("""<img src="cid:image1@contact-email" alt="logo"><IMG class='x' SRC='cid:image2@contact-email'>""");
        attachments.Select(attachment => (attachment.Name, attachment.ContentType, attachment.ContentBytes, attachment.ContentId, attachment.IsInline))
            .Should().Equal(
                ("image1.png", "image/png", Png, "image1@contact-email", true),
                ("image2.jpg", "image/jpeg", Jpeg, "image2@contact-email", true));
    }

    [Theory]
    [InlineData("gif")]
    [InlineData("webp")]
    public void Extract_GifAndWebp_AreAttachedToo(string type)
    {
        var (converted, attachments) = GraphInlineImages.Extract($"""<img src="data:image/{type};base64,{Png}">""");

        converted.Should().Be("""<img src="cid:image1@contact-email">""");
        attachments.Single().ContentType.Should().Be($"image/{type}");
        attachments.Single().Name.Should().Be($"image1.{type}");
    }

    [Fact]
    public void Extract_TheSameImageTwice_IsAttachedOnce()
    {
        var image = $"""<img src="data:image/png;base64,{Png}">""";

        var (converted, attachments) = GraphInlineImages.Extract(image + image);

        converted.Should().Be("""<img src="cid:image1@contact-email"><img src="cid:image1@contact-email">""");
        attachments.Should().ContainSingle();
    }

    [Fact]
    public void Extract_Base64WithLineBreaks_IsDecoded()
    {
        var wrapped = Png[..4] + "\n  " + Png[4..];

        var (_, attachments) = GraphInlineImages.Extract($"""<img src="data:image/png;base64,{wrapped}">""");

        attachments.Single().ContentBytes.Should().Be(Png);
    }

    [Theory]
    [InlineData("""<img src="data:image/png;base64,not*base64!">""")]
    [InlineData("""<img src="data:image/png;base64,">""")]
    [InlineData("""<img src="data:image/svg+xml;base64,PHN2Zz4=">""")]
    [InlineData("""<img src="https://example.com/logo.png">""")]
    [InlineData("""<a href="data:image/png;base64,iVBORw0K">link</a>""")]
    public void Extract_AnythingElse_StaysAsItIs(string html)
    {
        var (converted, attachments) = GraphInlineImages.Extract(html);

        converted.Should().Be(html);
        attachments.Should().BeEmpty();
    }
}
