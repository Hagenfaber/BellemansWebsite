using AwesomeAssertions;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Redirects;
using Brickhouse.Domain.Tests.Fixtures;

namespace Brickhouse.Domain.Tests.Redirects;

public class RedirectAutomationTests
{
    private static readonly DateTime Later = DomainFixtures.Now.AddHours(3);
    private readonly InMemoryRedirectRepository _redirects = new();

    [Fact]
    public async Task ApplyAsync_Move_CreatesAnAutomaticPermanentRedirect()
    {
        await ApplyAsync([new PathMove("/oud", "/nieuw")], "/nieuw");

        _redirects.Items.Should().ContainSingle().Which.Should().BeEquivalentTo(
            new { FromPath = "/oud", ToPath = "/nieuw", StatusCode = Redirect.Permanent, IsAutomatic = true, CreatedAt = Later });
    }

    [Fact]
    public async Task ApplyAsync_Move_RepointsRedirectsToTheOldPathSoThereAreNoChains()
    {
        var manual = Add(DomainFixtures.Redirect("/ouder", "/oud", Redirect.Temporary));

        await ApplyAsync([new PathMove("/oud", "/nieuw")], "/nieuw");

        manual.Should().BeEquivalentTo(new { ToPath = "/nieuw", StatusCode = Redirect.Temporary, IsAutomatic = false, UpdatedAt = (DateTime?)Later });
        _redirects.Items.Select(redirect => (redirect.FromPath, redirect.ToPath))
            .Should().BeEquivalentTo([("/ouder", "/nieuw"), ("/oud", "/nieuw")]);
    }

    [Fact]
    public async Task ApplyAsync_MoveOfAPathThatAlreadyRedirects_RepointsThatRedirect()
    {
        var existing = Add(DomainFixtures.Redirect("/oud", "/elders"));

        await ApplyAsync([new PathMove("/oud", "/nieuw")], "/nieuw");

        _redirects.Items.Should().Equal(existing);
        existing.ToPath.Should().Be("/nieuw");
    }

    [Fact]
    public async Task ApplyAsync_RedirectFromAPathThatIsLiveAgain_IsRemoved()
    {
        Add(DomainFixtures.Redirect("/over", "/over-ons", automatic: true));
        var other = Add(DomainFixtures.Redirect("/contact-oud", "/contact"));

        await ApplyAsync([], "/over", "/contact");

        _redirects.Items.Should().Equal(other);
    }

    [Fact]
    public async Task ApplyAsync_RepointingARedirectOntoItsOwnPath_RemovesIt()
    {
        Add(DomainFixtures.Redirect("/b", "/a"));

        await ApplyAsync([new PathMove("/a", "/b")]);

        _redirects.Items.Select(redirect => (redirect.FromPath, redirect.ToPath)).Should().Equal(("/a", "/b"));
    }

    [Fact]
    public async Task ApplyAsync_MoveOntoItself_CreatesNothing()
    {
        await ApplyAsync([new PathMove("/a", "/a")]);

        _redirects.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task ApplyAsync_SeveralMoves_AreAppliedInTurn()
    {
        await ApplyAsync([new PathMove("/over", "/over-ons"), new PathMove("/en/about", "/en/about-us")], "/over-ons", "/en/about-us");

        _redirects.Items.Select(redirect => (redirect.FromPath, redirect.ToPath))
            .Should().Equal(("/over", "/over-ons"), ("/en/about", "/en/about-us"));
    }

    private Redirect Add(Redirect redirect)
    {
        _redirects.Save(redirect);
        return redirect;
    }

    private Task ApplyAsync(IReadOnlyList<PathMove> moves, params string[] livePaths) =>
        new RedirectAutomation(_redirects).ApplyAsync(moves, livePaths.ToHashSet(), DomainFixtures.Edit(Later), CancellationToken.None);
}
