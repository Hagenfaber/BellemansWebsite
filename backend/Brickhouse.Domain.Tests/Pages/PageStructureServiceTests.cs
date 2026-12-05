using AwesomeAssertions;
using Brickhouse.Domain.Activity;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Redirects;
using Brickhouse.Domain.Tests.Fixtures;
using Shared.Domain;

namespace Brickhouse.Domain.Tests.Pages;

public class PageStructureServiceTests
{
    private readonly InMemorySite _site = InMemorySite.WithLanguages();

    [Fact]
    public async Task DeleteAsync_UnknownPage_FailsWithNotFound()
    {
        var result = await _site.PageStructure.DeleteAsync(Guid.CreateVersion7(), null, DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Page.NotFound).Should().BeTrue();
    }

    [Fact]
    public async Task DeleteAsync_HomePage_IsRefused()
    {
        var home = _site.Add(DomainFixtures.HomePage());

        var result = await _site.PageStructure.DeleteAsync(home.Id, null, DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Page.HomeCannotBeDeleted).Should().BeTrue();
        _site.Pages.Items.Should().Contain(home);
    }

    [Fact]
    public async Task DeleteAsync_WithoutARedirect_RemovesThePageAndRecordsIt()
    {
        var page = _site.Add(DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "oud"))));

        var result = await _site.PageStructure.DeleteAsync(page.Id, null, DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        _site.Pages.Items.Should().BeEmpty();
        _site.Redirects.Items.Should().BeEmpty();
        _site.Activity.Items.Should().ContainSingle().Which.Should().BeEquivalentTo(
            new { Action = ActivityActions.PageDeleted, TargetId = page.Id, TargetLabel = "oud" });
    }

    [Fact]
    public async Task DeleteAsync_TellsSearchEnginesThePagesFormerPaths()
    {
        var page = _site.Add(DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "oud"), ("en", "old"))));

        await _site.PageStructure.DeleteAsync(page.Id, null, DomainFixtures.Edit(), CancellationToken.None);

        _site.SearchEngines.Paths.Should().BeEquivalentTo(["/oud", "/en/old"]);
    }

    [Fact]
    public async Task DeleteAsync_Refused_TellsSearchEnginesNothing()
    {
        var home = _site.Add(DomainFixtures.HomePage());

        await _site.PageStructure.DeleteAsync(home.Id, null, DomainFixtures.Edit(), CancellationToken.None);

        _site.SearchEngines.Batches.Should().BeEmpty();
    }

    [Fact]
    public async Task DeleteAsync_RedirectingToAnUnknownPage_IsRefused()
    {
        var page = _site.Add(DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "oud"))));

        var result = await _site.PageStructure.DeleteAsync(page.Id, Guid.CreateVersion7(), DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Page.RedirectTargetInvalid).Should().BeTrue();
        _site.Pages.Items.Should().Contain(page);
    }

    [Fact]
    public async Task DeleteAsync_RedirectingToItself_IsRefused()
    {
        var page = _site.Add(DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "oud"))));

        var result = await _site.PageStructure.DeleteAsync(page.Id, page.Id, DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Page.RedirectTargetInvalid).Should().BeTrue();
        _site.Activity.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task DeleteAsync_WithARedirectTarget_RedirectsEveryLivePathToItInTheSameLanguage()
    {
        var page = _site.Add(DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "oud"), ("en", "old"))));
        var target = _site.Add(DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "nieuw"), ("en", "new"))));

        var result = await _site.PageStructure.DeleteAsync(page.Id, target.Id, DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        _site.Pages.Items.Should().Equal(target);
        _site.Redirects.Items.Select(redirect => (redirect.FromPath, redirect.ToPath, redirect.StatusCode, redirect.IsAutomatic))
            .Should().BeEquivalentTo([("/oud", "/nieuw", Redirect.Permanent, true), ("/en/old", "/en/new", Redirect.Permanent, true)]);
    }

    [Fact]
    public async Task DeleteAsync_ToATargetNotLiveInTheLanguage_RedirectsToItsDefaultLanguagePath()
    {
        var page = _site.Add(DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "oud"), ("en", "old"))));
        var target = _site.Add(DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "nieuw"))));

        await _site.PageStructure.DeleteAsync(page.Id, target.Id, DomainFixtures.Edit(), CancellationToken.None);

        _site.Redirects.Items.Select(redirect => (redirect.FromPath, redirect.ToPath))
            .Should().BeEquivalentTo([("/oud", "/nieuw"), ("/en/old", "/nieuw")]);
    }

    [Fact]
    public async Task DeleteAsync_ToAnUnpublishedTarget_RedirectsToTheHomePage()
    {
        var page = _site.Add(DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "oud"))));
        var target = _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "concept"))));

        await _site.PageStructure.DeleteAsync(page.Id, target.Id, DomainFixtures.Edit(), CancellationToken.None);

        _site.Redirects.Items.Select(redirect => (redirect.FromPath, redirect.ToPath)).Should().Equal(("/oud", "/"));
    }

    [Fact]
    public async Task DeleteAsync_WithARedirectTarget_RepointsRedirectsToTheDeletedPage()
    {
        var page = _site.Add(DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "oud"))));
        var target = _site.Add(DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "nieuw"))));
        _site.Add(DomainFixtures.Redirect("/ouder", "/oud"));

        await _site.PageStructure.DeleteAsync(page.Id, target.Id, DomainFixtures.Edit(), CancellationToken.None);

        _site.Redirects.Items.Select(redirect => (redirect.FromPath, redirect.ToPath))
            .Should().BeEquivalentTo([("/ouder", "/nieuw"), ("/oud", "/nieuw")]);
    }

    [Theory]
    [InlineData(new[] { 0, 1 })]
    [InlineData(new[] { 0, 1, 1 })]
    [InlineData(new[] { 0, 1, 9 })]
    [InlineData(new[] { 0, 1, 2, 9 })]
    [InlineData(new int[0])]
    public async Task ReorderAsync_NotNamingEveryPageExactlyOnce_IsRefused(int[] order)
    {
        var pages = ThreePages();
        var ids = order.Select(index => index < pages.Count ? pages[index].Id : Guid.CreateVersion7()).ToList();

        var result = await _site.PageStructure.ReorderAsync(ids, DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Page.OrderMismatch).Should().BeTrue();
        pages.Select(page => page.SortOrder).Should().Equal(0, 1, 2);
        _site.Activity.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task ReorderAsync_EveryPageOnce_PutsThemInThatOrder()
    {
        var pages = ThreePages();

        var result = await _site.PageStructure.ReorderAsync([pages[2].Id, pages[0].Id, pages[1].Id], DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        pages.Select(page => page.SortOrder).Should().Equal(1, 2, 0);
        _site.Activity.Items.Should().ContainSingle().Which.Should().BeEquivalentTo(
            new { Action = ActivityActions.PagesReordered, TargetType = ActivityTargets.Page, TargetId = (Guid?)null, TargetLabel = "Pages" });
    }

    private List<Page> ThreePages() =>
    [
        _site.Add(DomainFixtures.HomePage()),
        _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "a")), 1)),
        _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "b")), 2)),
    ];
}
