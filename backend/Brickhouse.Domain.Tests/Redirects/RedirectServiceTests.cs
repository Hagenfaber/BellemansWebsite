using AwesomeAssertions;
using Brickhouse.Domain.Activity;
using Brickhouse.Domain.Redirects;
using Brickhouse.Domain.Tests.Fixtures;
using Shared.Domain;

namespace Brickhouse.Domain.Tests.Redirects;

public class RedirectServiceTests
{
    private readonly InMemorySite _site = InMemorySite.WithLanguages();

    [Fact]
    public async Task CreateAsync_ValidRule_SavesAManualRedirect()
    {
        var (result, redirect) = await CreateAsync("/Oud", "/nieuw/");

        result.IsSuccessful.Should().BeTrue();
        redirect.Should().BeEquivalentTo(new { FromPath = "/oud", ToPath = "/nieuw", StatusCode = Redirect.Permanent, IsAutomatic = false });
        _site.Redirects.Items.Should().Equal(redirect);
        _site.Activity.Items.Should().ContainSingle().Which.Should().BeEquivalentTo(
            new { Action = ActivityActions.RedirectCreated, TargetType = ActivityTargets.Redirect, TargetId = (Guid?)redirect.Id, TargetLabel = "/oud → /nieuw" });
    }

    [Fact]
    public async Task CreateAsync_InvalidRule_Fails()
    {
        var (result, _) = await CreateAsync("", "/nieuw");

        result.HasError(ValidationKeys.Redirect.FromPathInvalid).Should().BeTrue();
        _site.Redirects.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task CreateAsync_FromAPathAnotherRedirectHas_FailsWithAlreadyExists()
    {
        _site.Add(DomainFixtures.Redirect("/oud", "/nieuw"));

        var (result, _) = await CreateAsync("/OUD/", "/elders");

        result.HasError(ValidationKeys.Redirect.AlreadyExists).Should().BeTrue();
        result.ValidationMessages.Single().Parameters.Should().Equal("/oud");
    }

    [Theory]
    [InlineData("/")]
    [InlineData("/over")]
    [InlineData("/en/about")]
    public async Task CreateAsync_FromALivePagePath_IsRefused(string from)
    {
        _site.Add(DomainFixtures.HomePage());
        _site.Add(DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "over"), ("en", "about"))));

        var (result, _) = await CreateAsync(from, "/elders");

        result.HasError(ValidationKeys.Redirect.FromPathIsLivePage).Should().BeTrue();
    }

    [Fact]
    public async Task CreateAsync_FromASlugThatIsOnlyInADraft_IsAccepted()
    {
        _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "concept"))));

        var (result, _) = await CreateAsync("/concept", "/elders");

        result.IsSuccessful.Should().BeTrue();
    }

    [Fact]
    public async Task CreateAsync_ClosingALoop_IsRefused()
    {
        _site.Add(DomainFixtures.Redirect("/b", "/a"));

        var (result, _) = await CreateAsync("/a", "/b");

        result.HasError(ValidationKeys.Redirect.CreatesLoop).Should().BeTrue();
        result.ValidationMessages.Single().Parameters.Should().Equal("/b");
    }

    [Fact]
    public async Task CreateAsync_ClosingALoopThroughSeveralRedirects_IsRefused()
    {
        _site.Add(DomainFixtures.Redirect("/b", "/c"));
        _site.Add(DomainFixtures.Redirect("/c", "/a"));

        var (result, _) = await CreateAsync("/a", "/b");

        result.HasError(ValidationKeys.Redirect.CreatesLoop).Should().BeTrue();
    }

    [Fact]
    public async Task CreateAsync_ExtendingAChainThatEnds_IsAccepted()
    {
        _site.Add(DomainFixtures.Redirect("/b", "/c"));

        var (result, _) = await CreateAsync("/a", "/b");

        result.IsSuccessful.Should().BeTrue();
    }

    [Fact]
    public async Task UpdateAsync_UnknownRedirect_FailsWithNotFound()
    {
        var (result, _) = await _site.RedirectService.UpdateAsync(
            Guid.CreateVersion7(), new RedirectRule("/a", "/b", Redirect.Permanent), DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Redirect.NotFound).Should().BeTrue();
    }

    [Fact]
    public async Task UpdateAsync_InvalidRule_Fails()
    {
        var redirect = _site.Add(DomainFixtures.Redirect("/oud", "/nieuw"));

        var (result, _) = await UpdateAsync(redirect, "/oud", "/oud");

        result.HasError(ValidationKeys.Redirect.PointsToItself).Should().BeTrue();
    }

    [Fact]
    public async Task UpdateAsync_KeepingItsOwnFromPath_UpdatesAndMakesItManual()
    {
        var redirect = _site.Add(DomainFixtures.Redirect("/oud", "/nieuw", automatic: true));

        var (result, updated) = await UpdateAsync(redirect, "/oud", "/elders");

        result.IsSuccessful.Should().BeTrue();
        updated.Should().BeSameAs(redirect);
        redirect.ToPath.Should().Be("/elders");
        redirect.IsAutomatic.Should().BeFalse();
        _site.Activity.Actions.Should().Equal(ActivityActions.RedirectUpdated);
    }

    [Fact]
    public async Task UpdateAsync_ToTheFromPathOfAnother_FailsWithAlreadyExists()
    {
        _site.Add(DomainFixtures.Redirect("/a", "/x"));
        var redirect = _site.Add(DomainFixtures.Redirect("/b", "/x"));

        var (result, _) = await UpdateAsync(redirect, "/a", "/y");

        result.HasError(ValidationKeys.Redirect.AlreadyExists).Should().BeTrue();
        redirect.FromPath.Should().Be("/b");
    }

    [Fact]
    public async Task UpdateAsync_ClosingALoop_IsRefused()
    {
        _site.Add(DomainFixtures.Redirect("/a", "/b"));
        var redirect = _site.Add(DomainFixtures.Redirect("/b", "/c"));

        var (result, _) = await UpdateAsync(redirect, "/b", "/a");

        result.HasError(ValidationKeys.Redirect.CreatesLoop).Should().BeTrue();
    }

    [Fact]
    public async Task DeleteAsync_UnknownRedirect_FailsWithNotFound()
    {
        var result = await _site.RedirectService.DeleteAsync(Guid.CreateVersion7(), DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Redirect.NotFound).Should().BeTrue();
    }

    [Fact]
    public async Task DeleteAsync_RemovesTheRedirectAndRecordsIt()
    {
        var redirect = _site.Add(DomainFixtures.Redirect("/oud", "/nieuw"));

        var result = await _site.RedirectService.DeleteAsync(redirect.Id, DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        _site.Redirects.Items.Should().BeEmpty();
        _site.Activity.Actions.Should().Equal(ActivityActions.RedirectDeleted);
    }

    [Fact]
    public void FindLoop_WithoutOtherRedirects_IsNull()
    {
        RedirectService.FindLoop(new RedirectRule("/a", "/b", Redirect.Permanent), []).Should().BeNull();
    }

    [Fact]
    public void FindLoop_IntoAnExistingCycle_NamesWhereItRepeats()
    {
        var others = new[] { DomainFixtures.Redirect("/b", "/c"), DomainFixtures.Redirect("/c", "/b") };

        RedirectService.FindLoop(new RedirectRule("/a", "/b", Redirect.Permanent), others).Should().Be("/b");
    }

    private Task<JV.ResultUtilities.Result<Redirect>> CreateAsync(string from, string to) =>
        _site.RedirectService.CreateAsync(new RedirectRule(from, to, Redirect.Permanent), DomainFixtures.Edit(), CancellationToken.None);

    private Task<JV.ResultUtilities.Result<Redirect>> UpdateAsync(Redirect redirect, string from, string to) =>
        _site.RedirectService.UpdateAsync(redirect.Id, new RedirectRule(from, to, Redirect.Permanent), DomainFixtures.Edit(), CancellationToken.None);
}
