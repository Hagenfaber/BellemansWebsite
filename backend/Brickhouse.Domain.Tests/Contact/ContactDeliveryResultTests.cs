using AwesomeAssertions;
using Brickhouse.Domain.Contact;

namespace Brickhouse.Domain.Tests.Contact;

public class ContactDeliveryResultTests
{
    [Fact]
    public void Factories_SetTheErrorKind()
    {
        ContactDeliveryResult.Success(202, null, TimeSpan.Zero).IsSuccess.Should().BeTrue();
        ContactDeliveryResult.Transient(429, null, TimeSpan.Zero, TimeSpan.FromSeconds(30)).RetryAfter.Should().Be(TimeSpan.FromSeconds(30));
        ContactDeliveryResult.Permanent(401, null, TimeSpan.Zero).ErrorKind.Should().Be(ContactDeliveryErrorKind.Permanent);
    }

    [Fact]
    public void ResponseText_IsCutToTheMaximum()
    {
        var result = ContactDeliveryResult.Permanent(400, new string('x', 2500), TimeSpan.Zero);

        result.ResponseText.Should().HaveLength(ContactTexts.MaxLength);
        result.WithResponseText(new string('y', 2500)).ResponseText.Should().HaveLength(ContactTexts.MaxLength);
    }

    [Fact]
    public void Describe_WithoutText_NamesTheErrorKind()
    {
        ContactDeliveryResult.Transient(null, null, TimeSpan.Zero).Describe().Should().Be("Transient");
        ContactDeliveryResult.Transient(503, null, TimeSpan.Zero).Describe().Should().Be("HTTP 503: Transient");
    }

    [Fact]
    public void ForStorage_KeepsNullAndShortTexts()
    {
        ContactTexts.ForStorage(null).Should().BeNull();
        ContactTexts.ForStorage("ok").Should().Be("ok");
    }
}
