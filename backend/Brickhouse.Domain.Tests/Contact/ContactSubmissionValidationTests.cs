using AwesomeAssertions;
using Brickhouse.Domain.Contact;

namespace Brickhouse.Domain.Tests.Contact;

public class ContactSubmissionValidationTests
{
    private static readonly ContactSubmission Valid = ContactFixtures.Submission;

    public static TheoryData<ContactSubmission, string> InvalidSubmissions() => new()
    {
        { Valid with { Name = null }, "contact.name.required" },
        { Valid with { Name = "   " }, "contact.name.required" },
        { Valid with { Name = new string('a', 201) }, "contact.name.tooLong" },
        { Valid with { Name = "Jan\nPeeters" }, "contact.name.invalid" },
        { Valid with { Email = "" }, "contact.email.required" },
        { Valid with { Email = "jan" }, "contact.email.invalid" },
        { Valid with { Email = "jan@localhost" }, "contact.email.invalid" },
        { Valid with { Email = "Jan <jan@example.com>" }, "contact.email.invalid" },
        { Valid with { Email = "jan peeters@example.com" }, "contact.email.invalid" },
        { Valid with { Email = new string('a', 310) + "@example.com" }, "contact.email.tooLong" },
        { Valid with { Phone = new string('1', 51) }, "contact.phone.tooLong" },
        { Valid with { Phone = "0470\r\n123" }, "contact.phone.invalid" },
        { Valid with { Message = null }, "contact.message.required" },
        { Valid with { Message = " \n " }, "contact.message.required" },
        { Valid with { Message = new string('m', 5001) }, "contact.message.tooLong" },
        { Valid with { Message = "Hallo\0" }, "contact.message.invalid" },
        { Valid with { Language = "" }, "contact.language.invalid" },
        { Valid with { Language = "Dutch" }, "contact.language.invalid" },
        { Valid with { PagePath = null }, "contact.pagePath.invalid" },
        { Valid with { PagePath = "/con tact" }, "contact.pagePath.invalid" },
    };

    [Theory]
    [MemberData(nameof(InvalidSubmissions))]
    public void Validate_InvalidField_FailsWithItsKeyAndFieldName(ContactSubmission submission, string key)
    {
        var (result, _) = ContactSubmissionValidation.Validate(submission);

        result.IsFailure.Should().BeTrue();
        var message = result.ValidationMessages.Should().ContainSingle().Subject;
        message.TranslationKey.Should().Be(key);
        message.KeyDefinition.FieldName.Should().Be(key.Split('.')[1]);
    }

    [Fact]
    public void Validate_SeveralInvalidFields_ReportsEveryField()
    {
        var (result, _) = ContactSubmissionValidation.Validate(new ContactSubmission(null, "x", null, null, "nl", "/"));

        result.ValidationMessages.Select(message => message.TranslationKey).Should().BeEquivalentTo(
            "contact.name.required", "contact.email.invalid", "contact.message.required");
    }

    [Fact]
    public void Validate_TooLong_CarriesTheMaximum()
    {
        var (result, _) = ContactSubmissionValidation.Validate(Valid with { Message = new string('m', 5001) });

        result.ValidationMessages.Single().Parameters.Should().Equal("5000");
    }

    [Fact]
    public void Validate_ValidSubmission_TrimsTextsAndNormalisesThePath()
    {
        var (result, valid) = ContactSubmissionValidation.Validate(
            Valid with { Name = "  Jan  ", Email = " jan@example.com ", Message = "\n Hallo\nwereld \n", PagePath = "https://site.example/Contact/?x=1" });

        result.IsSuccessful.Should().BeTrue();
        valid.Name.Should().Be("Jan");
        valid.Email.Should().Be("jan@example.com");
        valid.Message.Should().Be("Hallo\nwereld");
        valid.PagePath.Should().Be("/contact");
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public void Validate_BlankPhone_IsNone(string? phone)
    {
        var (result, valid) = ContactSubmissionValidation.Validate(Valid with { Phone = phone });

        result.IsSuccessful.Should().BeTrue();
        valid.Phone.Should().BeNull();
    }

    [Theory]
    [InlineData("jan.peeters+site@example.co.uk")]
    [InlineData("j@x.be")]
    public void Validate_CommonAddresses_AreValid(string email)
    {
        var (result, _) = ContactSubmissionValidation.Validate(Valid with { Email = email });

        result.IsSuccessful.Should().BeTrue();
    }

    [Fact]
    public void Validate_LimitsAreInclusive()
    {
        var (result, _) = ContactSubmissionValidation.Validate(Valid with
        {
            Name = new string('a', 200),
            Phone = new string('1', 50),
            Message = new string('m', 5000),
            Email = new string('a', 308) + "@example.com",
            Language = "nl-BE",
        });

        result.IsSuccessful.Should().BeTrue();
    }
}
