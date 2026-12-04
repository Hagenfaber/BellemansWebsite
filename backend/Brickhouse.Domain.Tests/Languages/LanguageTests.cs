using AwesomeAssertions;
using Brickhouse.Domain.Languages;
using Brickhouse.Domain.Tests.Fixtures;
using Shared.Domain;

namespace Brickhouse.Domain.Tests.Languages;

public class LanguageTests
{
    private static readonly DateTime Now = DomainFixtures.Now;

    [Theory]
    [InlineData("nl")]
    [InlineData("fr")]
    [InlineData("nds")]
    [InlineData("nl-BE")]
    public void Create_WithValidCode_CreatesUnpublishedNonDefaultLanguage(string code)
    {
        var (result, language) = Language.Create(code, "  Nederlands ", Now);

        result.IsSuccessful.Should().BeTrue();
        language.Code.Should().Be(code);
        language.Name.Should().Be("Nederlands");
        language.IsDefault.Should().BeFalse();
        language.IsPublished.Should().BeFalse();
        language.CreatedAt.Should().Be(Now);
        language.Id.Version.Should().Be(7);
    }

    [Theory]
    [InlineData("NL")]
    [InlineData("n")]
    [InlineData("nederlands")]
    [InlineData("nl_BE")]
    [InlineData("nl-be")]
    [InlineData("nl-BEL")]
    [InlineData("12")]
    [InlineData(" nl")]
    public void Create_WithMalformedCode_FailsWithCodeInvalid(string code)
    {
        var (result, _) = Language.Create(code, "Name", Now);

        result.HasError(ValidationKeys.Language.CodeInvalid).Should().BeTrue();
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public void Create_WithoutCode_FailsWithCodeRequired(string? code)
    {
        var (result, _) = Language.Create(code, "Name", Now);

        result.HasError(ValidationKeys.Language.CodeRequired).Should().BeTrue();
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("  ")]
    public void Create_WithoutName_FailsWithNameRequired(string? name)
    {
        var (result, _) = Language.Create("nl", name, Now);

        result.HasError(ValidationKeys.Language.NameRequired).Should().BeTrue();
    }

    [Fact]
    public void Create_WithNameOverMaxLength_FailsWithNameTooLong()
    {
        var (result, _) = Language.Create("nl", new string('a', Language.NameMaxLength + 1), Now);

        result.HasError(ValidationKeys.Language.NameTooLong).Should().BeTrue();
    }

    [Fact]
    public void Rename_WithValidName_TrimsAndStampsUpdate()
    {
        var language = DomainFixtures.Language();
        var later = Now.AddHours(1);

        var result = language.Rename(" Vlaams ", later);

        result.IsSuccessful.Should().BeTrue();
        language.Name.Should().Be("Vlaams");
        language.UpdatedAt.Should().Be(later);
    }

    [Fact]
    public void Rename_WithBlankName_FailsAndKeepsName()
    {
        var language = DomainFixtures.Language(name: "Nederlands");

        var result = language.Rename(" ", Now);

        result.HasError(ValidationKeys.Language.NameRequired).Should().BeTrue();
        language.Name.Should().Be("Nederlands");
    }

    [Fact]
    public void MakeDefault_PublishesTheLanguage()
    {
        var language = DomainFixtures.Language();

        language.MakeDefault(Now);

        language.IsDefault.Should().BeTrue();
        language.IsPublished.Should().BeTrue();
    }

    [Fact]
    public void RevokeDefault_KeepsTheLanguagePublished()
    {
        var language = DomainFixtures.Language(isDefault: true);

        language.RevokeDefault(Now);

        language.IsDefault.Should().BeFalse();
        language.IsPublished.Should().BeTrue();
    }

    [Fact]
    public void Unpublish_DefaultLanguage_FailsAndStaysPublished()
    {
        var language = DomainFixtures.Language(isDefault: true);

        var result = language.Unpublish(Now);

        result.HasError(ValidationKeys.Language.DefaultCannotBeUnpublished).Should().BeTrue();
        language.IsPublished.Should().BeTrue();
    }

    [Fact]
    public void Unpublish_OtherLanguage_Unpublishes()
    {
        var language = DomainFixtures.Language(code: "en", isPublished: true);

        var result = language.Unpublish(Now);

        result.IsSuccessful.Should().BeTrue();
        language.IsPublished.Should().BeFalse();
    }

    [Fact]
    public void EnsureDeletable_DefaultLanguage_Fails()
    {
        var language = DomainFixtures.Language(isDefault: true);

        language.EnsureDeletable().HasError(ValidationKeys.Language.DefaultCannotBeDeleted).Should().BeTrue();
    }

    [Fact]
    public void EnsureDeletable_OtherLanguage_Succeeds()
    {
        DomainFixtures.Language(code: "en").EnsureDeletable().IsSuccessful.Should().BeTrue();
    }
}
