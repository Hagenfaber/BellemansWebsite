using AwesomeAssertions;
using Brickhouse.Domain.Redirects;
using Brickhouse.Domain.Tests.Fixtures;
using Shared.Domain;

namespace Brickhouse.Domain.Tests.Redirects;

public class RedirectTests
{
    [Fact]
    public void Create_NormalisesBothPaths()
    {
        var (result, redirect) = Redirect.Create(
            new RedirectRule("  /Oud/ ", "https://example.com/Nieuw?x=1", Redirect.Temporary), isAutomatic: true, DomainFixtures.Edit());

        result.IsSuccessful.Should().BeTrue();
        redirect.Should().BeEquivalentTo(new
        {
            FromPath = "/oud",
            ToPath = "/nieuw",
            StatusCode = Redirect.Temporary,
            IsAutomatic = true,
            CreatedAt = DomainFixtures.Now,
            CreatedBy = DomainFixtures.Editor,
            UpdatedAt = (DateTime?)null,
            HitCount = 0L,
            LastHitAt = (DateTime?)null,
        });
    }

    [Theory]
    [InlineData("", "/nieuw", "Redirect.FromPathInvalid")]
    [InlineData("/oud pad", "/nieuw", "Redirect.FromPathInvalid")]
    [InlineData("/oud", " ", "Redirect.ToPathInvalid")]
    public void Create_WithAnInvalidPath_Fails(string from, string to, string key)
    {
        var (result, _) = Redirect.Create(new RedirectRule(from, to, Redirect.Permanent), isAutomatic: false, DomainFixtures.Edit());

        result.ValidationMessages.Select(message => message.TranslationKey).Should().Equal(key);
    }

    [Fact]
    public void Create_WithTwoInvalidPaths_ReportsBoth()
    {
        var (result, _) = Redirect.Create(new RedirectRule(null!, "", Redirect.Permanent), isAutomatic: false, DomainFixtures.Edit());

        result.HasError(ValidationKeys.Redirect.FromPathInvalid).Should().BeTrue();
        result.HasError(ValidationKeys.Redirect.ToPathInvalid).Should().BeTrue();
    }

    [Theory]
    [InlineData(0)]
    [InlineData(200)]
    [InlineData(307)]
    [InlineData(308)]
    public void Create_WithAStatusOtherThan301Or302_Fails(int statusCode)
    {
        var (result, _) = Redirect.Create(new RedirectRule("/oud", "/nieuw", statusCode), isAutomatic: false, DomainFixtures.Edit());

        result.HasError(ValidationKeys.Redirect.StatusCodeInvalid).Should().BeTrue();
    }

    [Theory]
    [InlineData("/oud", "/oud")]
    [InlineData("/oud", "/OUD/")]
    [InlineData("/oud?a=1", "https://example.com/oud")]
    public void Create_ToItself_Fails(string from, string to)
    {
        var (result, _) = Redirect.Create(new RedirectRule(from, to, Redirect.Permanent), isAutomatic: false, DomainFixtures.Edit());

        result.HasError(ValidationKeys.Redirect.PointsToItself).Should().BeTrue();
    }

    [Fact]
    public void Update_ReplacesTheRuleAndMakesItManual()
    {
        var redirect = DomainFixtures.Redirect("/oud", "/nieuw", automatic: true);
        var later = DomainFixtures.Now.AddDays(1);

        var result = redirect.Update(new RedirectRule("/Ander", "/elders/", Redirect.Temporary), later);

        result.IsSuccessful.Should().BeTrue();
        redirect.Should().BeEquivalentTo(new
        {
            FromPath = "/ander",
            ToPath = "/elders",
            StatusCode = Redirect.Temporary,
            IsAutomatic = false,
            UpdatedAt = (DateTime?)later,
        });
    }

    [Fact]
    public void Update_Invalid_ChangesNothing()
    {
        var redirect = DomainFixtures.Redirect("/oud", "/nieuw", automatic: true);

        var result = redirect.Update(new RedirectRule("/oud", "/nieuw", 303), DomainFixtures.Now);

        result.HasError(ValidationKeys.Redirect.StatusCodeInvalid).Should().BeTrue();
        redirect.IsAutomatic.Should().BeTrue();
        redirect.UpdatedAt.Should().BeNull();
    }

    [Fact]
    public void Retarget_PointsTheRedirectElsewhere()
    {
        var redirect = DomainFixtures.Redirect("/oud", "/nieuw");

        redirect.Retarget("/nieuwer", DomainFixtures.Now.AddHours(1));

        redirect.ToPath.Should().Be("/nieuwer");
        redirect.UpdatedAt.Should().Be(DomainFixtures.Now.AddHours(1));
    }
}
