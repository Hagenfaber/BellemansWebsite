using AwesomeAssertions;
using Brickhouse.Domain.Languages;
using Brickhouse.Domain.Tests.Fixtures;
using Microsoft.Extensions.Time.Testing;
using Moq;
using Shared.Domain;

namespace Brickhouse.Domain.Tests.Languages;

public class LanguageServiceTests
{
    private readonly Mock<ILanguageRepository> _repository = new();
    private readonly FakeTimeProvider _time = new(new DateTimeOffset(DomainFixtures.Now.AddDays(1)));
    private readonly LanguageService _sut;

    public LanguageServiceTests()
    {
        _sut = new LanguageService(_repository.Object, _time);
    }

    [Fact]
    public async Task CreateAsync_NewCode_SavesAnUnpublishedLanguage()
    {
        var (result, language) = await _sut.CreateAsync("fr", "Français", CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        language.IsPublished.Should().BeFalse();
        language.CreatedAt.Should().Be(_time.GetUtcNow().UtcDateTime);
        _repository.Verify(repository => repository.Save(language), Times.Once);
    }

    [Fact]
    public async Task CreateAsync_ExistingCode_FailsWithAlreadyExistsAndSavesNothing()
    {
        _repository.Setup(repository => repository.ExistsByCodeAsync("fr", It.IsAny<CancellationToken>())).ReturnsAsync(true);

        var (result, _) = await _sut.CreateAsync("fr", "Français", CancellationToken.None);

        result.HasError(ValidationKeys.Language.AlreadyExists).Should().BeTrue();
        _repository.Verify(repository => repository.Save(It.IsAny<Language>()), Times.Never);
    }

    [Fact]
    public async Task CreateAsync_InvalidCode_FailsBeforeQuerying()
    {
        var (result, _) = await _sut.CreateAsync("FR", "Français", CancellationToken.None);

        result.HasError(ValidationKeys.Language.CodeInvalid).Should().BeTrue();
        _repository.Verify(repository => repository.ExistsByCodeAsync(It.IsAny<string>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task UpdateAsync_UnknownCode_FailsWithNotFound()
    {
        var (result, _) = await _sut.UpdateAsync("xx", "Name", true, CancellationToken.None);

        result.HasError(ValidationKeys.Language.NotFound).Should().BeTrue();
    }

    [Fact]
    public async Task UpdateAsync_RenamesAndPublishes()
    {
        var english = Arrange(DomainFixtures.Language("en", "English"));

        var (result, language) = await _sut.UpdateAsync("en", "Engels", true, CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        language.Should().BeSameAs(english);
        english.Name.Should().Be("Engels");
        english.IsPublished.Should().BeTrue();
    }

    [Fact]
    public async Task UpdateAsync_UnpublishesAnotherLanguage()
    {
        var english = Arrange(DomainFixtures.Language("en", "English", isPublished: true));

        var (result, _) = await _sut.UpdateAsync("en", "English", false, CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        english.IsPublished.Should().BeFalse();
    }

    [Fact]
    public async Task UpdateAsync_UnpublishingTheDefault_Fails()
    {
        Arrange(DomainFixtures.Language("nl", isDefault: true));

        var (result, _) = await _sut.UpdateAsync("nl", "Nederlands", false, CancellationToken.None);

        result.HasError(ValidationKeys.Language.DefaultCannotBeUnpublished).Should().BeTrue();
    }

    [Fact]
    public async Task UpdateAsync_BlankName_FailsWithNameRequired()
    {
        Arrange(DomainFixtures.Language("en"));

        var (result, _) = await _sut.UpdateAsync("en", " ", true, CancellationToken.None);

        result.HasError(ValidationKeys.Language.NameRequired).Should().BeTrue();
    }

    [Fact]
    public async Task SetDefaultAsync_MovesTheDefaultAndPublishesTheNewOne()
    {
        var dutch = DomainFixtures.Language("nl", isDefault: true);
        var english = DomainFixtures.Language("en", "English");
        _repository.Setup(repository => repository.GetAllAsync(It.IsAny<CancellationToken>())).ReturnsAsync([dutch, english]);

        var (result, language) = await _sut.SetDefaultAsync("en", CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        language.Should().BeSameAs(english);
        english.IsDefault.Should().BeTrue();
        english.IsPublished.Should().BeTrue();
        dutch.IsDefault.Should().BeFalse();
        dutch.IsPublished.Should().BeTrue();
    }

    [Fact]
    public async Task SetDefaultAsync_OnTheCurrentDefault_KeepsItTheDefault()
    {
        var dutch = DomainFixtures.Language("nl", isDefault: true);
        _repository.Setup(repository => repository.GetAllAsync(It.IsAny<CancellationToken>())).ReturnsAsync([dutch]);

        var (result, _) = await _sut.SetDefaultAsync("nl", CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        dutch.IsDefault.Should().BeTrue();
    }

    [Fact]
    public async Task SetDefaultAsync_UnknownCode_FailsWithNotFound()
    {
        _repository.Setup(repository => repository.GetAllAsync(It.IsAny<CancellationToken>())).ReturnsAsync([]);

        var (result, _) = await _sut.SetDefaultAsync("xx", CancellationToken.None);

        result.HasError(ValidationKeys.Language.NotFound).Should().BeTrue();
    }

    [Fact]
    public async Task DeleteAsync_OtherLanguage_DeletesIt()
    {
        var english = Arrange(DomainFixtures.Language("en"));

        var result = await _sut.DeleteAsync("en", CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        _repository.Verify(repository => repository.Delete(english), Times.Once);
    }

    [Fact]
    public async Task DeleteAsync_TheDefault_FailsAndDeletesNothing()
    {
        Arrange(DomainFixtures.Language("nl", isDefault: true));

        var result = await _sut.DeleteAsync("nl", CancellationToken.None);

        result.HasError(ValidationKeys.Language.DefaultCannotBeDeleted).Should().BeTrue();
        _repository.Verify(repository => repository.Delete(It.IsAny<Language>()), Times.Never);
    }

    [Fact]
    public async Task DeleteAsync_UnknownCode_FailsWithNotFound()
    {
        var result = await _sut.DeleteAsync("xx", CancellationToken.None);

        result.HasError(ValidationKeys.Language.NotFound).Should().BeTrue();
    }

    private Language Arrange(Language language)
    {
        _repository.Setup(repository => repository.GetByCodeAsync(language.Code, It.IsAny<CancellationToken>()))
            .ReturnsAsync(language);
        return language;
    }
}
