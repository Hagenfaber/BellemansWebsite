using AwesomeAssertions;
using Brickhouse.Domain.Activity;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Globals;
using Brickhouse.Domain.Publishing;
using Brickhouse.Domain.Tests.Fixtures;
using Shared.Domain;
using static Brickhouse.Domain.Tests.Fixtures.IssueSummary;

namespace Brickhouse.Domain.Tests.Globals;

public class GlobalsServiceTests
{
    private readonly InMemorySite _site = InMemorySite.WithLanguages();

    [Fact]
    public async Task GetAsync_BeforeSeeding_IsAnEmptyDraftThatIsNotSaved()
    {
        var change = await _site.GlobalsService.GetAsync(DomainFixtures.Edit(), CancellationToken.None);

        change.Applied.Should().BeTrue();
        change.Globals.Revision.Should().Be(1);
        change.Globals.Draft.Values.EnumerateObject().Should().BeEmpty();
        change.Issues.Summary().Should().Equal(Warning(IssueCodes.ValueRequired, "values.siteName.nl"));
        _site.Globals.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task GetAsync_ReturnsTheStoredGlobals()
    {
        var globals = _site.AddGlobals(Complete("Example"));

        var change = await _site.GlobalsService.GetAsync(DomainFixtures.Edit(), CancellationToken.None);

        change.Globals.Should().BeSameAs(globals);
        change.Issues.Should().BeEmpty();
    }

    [Fact]
    public async Task SaveDraftAsync_BeforeSeeding_CreatesAndSavesTheGlobals()
    {
        var (result, change) = await _site.GlobalsService.SaveDraftAsync(1, Complete("Example"), DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        change.Applied.Should().BeTrue();
        change.Globals.Revision.Should().Be(2);
        _site.Globals.Items.Should().ContainSingle().Which.Should().BeSameAs(change.Globals);
    }

    [Fact]
    public async Task SaveDraftAsync_StaleRevision_Fails()
    {
        _site.AddGlobals(Complete("Example"));

        var (result, _) = await _site.GlobalsService.SaveDraftAsync(0, Complete("Other"), DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Publishing.StaleRevision).Should().BeTrue();
    }

    [Fact]
    public async Task SaveDraftAsync_WithStructuralErrors_IsNotApplied()
    {
        var globals = _site.AddGlobals(Complete("Example"));
        var document = new GlobalsDocument { Values = DomainFixtures.Json("""{ "siteName": { "nl": "Example" }, "primary": "red" }""") };

        var (_, change) = await _site.GlobalsService.SaveDraftAsync(1, document, DomainFixtures.Edit(), CancellationToken.None);

        change.Applied.Should().BeFalse();
        change.Issues.Summary().Should().Equal(Error(IssueCodes.ValueWrongKind, "values.primary"));
        globals.Revision.Should().Be(1);
    }

    [Fact]
    public async Task PublishAsync_Incomplete_IsNotApplied()
    {
        var globals = _site.AddGlobals(new GlobalsDocument(), publish: false);

        var change = await _site.GlobalsService.PublishAsync(DomainFixtures.Edit(), CancellationToken.None);

        change.Applied.Should().BeFalse();
        change.Issues.Summary().Should().Equal(Error(IssueCodes.ValueRequired, "values.siteName.nl"));
        globals.Published.Should().BeNull();
        _site.Globals.Versions.Should().BeEmpty();
        _site.Activity.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task PublishAsync_Complete_PublishesAVersion()
    {
        var globals = _site.AddGlobals(Complete("Example"), publish: false);

        var change = await _site.GlobalsService.PublishAsync(DomainFixtures.Edit(), CancellationToken.None);

        change.Applied.Should().BeTrue();
        globals.Status.Should().Be(PublicationStatus.Published);
        _site.Globals.Versions.Should().ContainSingle().Which.Number.Should().Be(1);
        _site.Activity.Items.Should().ContainSingle().Which.Should().BeEquivalentTo(
            new { Action = ActivityActions.GlobalsPublished, TargetType = ActivityTargets.Globals, TargetId = (Guid?)null, TargetLabel = "Globals" });
    }

    [Fact]
    public async Task DiscardAsync_NeverPublished_Fails()
    {
        var (result, _) = await _site.GlobalsService.DiscardAsync(DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Publishing.NothingPublished).Should().BeTrue();
        _site.Activity.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task DiscardAsync_Published_RestoresThePublishedValues()
    {
        var globals = _site.AddGlobals(Complete("Example"));
        globals.SaveDraft(globals.Revision, Complete("Changed"), DomainFixtures.Edit());

        var (result, change) = await _site.GlobalsService.DiscardAsync(DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        change.Applied.Should().BeTrue();
        globals.Status.Should().Be(PublicationStatus.Published);
        _site.Activity.Actions.Should().Equal(ActivityActions.GlobalsDiscarded);
    }

    [Fact]
    public async Task RestoreVersionAsync_UnknownVersion_Fails()
    {
        var (result, _) = await _site.GlobalsService.RestoreVersionAsync(3, DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Publishing.VersionNotFound).Should().BeTrue();
    }

    [Fact]
    public async Task RestoreVersionAsync_CopiesTheVersionIntoTheDraft()
    {
        var globals = _site.AddGlobals(Complete("First"));
        _site.Globals.AddVersion(GlobalsVersion.Create(globals, 1, DomainFixtures.Edit()));
        globals.SaveDraft(globals.Revision, Complete("Second"), DomainFixtures.Edit());

        var (result, change) = await _site.GlobalsService.RestoreVersionAsync(1, DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        change.Globals.Draft.Values.GetProperty("siteName").GetProperty("nl").GetString().Should().Be("First");
        _site.Activity.Actions.Should().Equal(ActivityActions.GlobalsRestored);
    }

    private static GlobalsDocument Complete(string siteName) =>
        new() { Values = DomainFixtures.Json($$"""{ "siteName": { "nl": "{{siteName}}" } }""") };
}
