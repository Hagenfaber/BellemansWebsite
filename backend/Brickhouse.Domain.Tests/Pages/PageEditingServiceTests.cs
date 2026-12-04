using AwesomeAssertions;
using Brickhouse.Domain.Activity;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Tests.Fixtures;
using Shared.Domain;
using static Brickhouse.Domain.Tests.Fixtures.IssueSummary;

namespace Brickhouse.Domain.Tests.Pages;

public class PageEditingServiceTests
{
    private readonly InMemorySite _site = InMemorySite.WithLanguages();

    [Fact]
    public async Task GetAsync_UnknownPage_FailsWithNotFound()
    {
        var (result, _) = await _site.PageEditing.GetAsync(Guid.CreateVersion7(), CancellationToken.None);

        result.HasError(ValidationKeys.Page.NotFound).Should().BeTrue();
    }

    [Fact]
    public async Task GetAsync_ReturnsThePageWithTheIssuesOfItsDraft()
    {
        var page = _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "over")).WithSections(
            DomainFixtures.Section("text", """{ "note": "n" }"""))));

        var (result, change) = await _site.PageEditing.GetAsync(page.Id, CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        change.Page.Should().BeSameAs(page);
        change.Applied.Should().BeTrue();
        change.Issues.Summary().Should().Equal(Warning(IssueCodes.ValueRequired, "sections[0].values.body.nl"));
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public async Task CreateAsync_WithoutATitle_FailsAndSavesNothing(string? title)
    {
        var (result, _) = await _site.PageEditing.CreateAsync(title, null, DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Page.TitleRequired).Should().BeTrue();
        _site.Pages.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task CreateAsync_WithATitleOverTheLimit_Fails()
    {
        var title = new string('a', PageLimits.NavigationLabelMaxLength + 1);

        var (result, _) = await _site.PageEditing.CreateAsync(title, null, DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Page.TitleTooLong).Should().BeTrue();
    }

    [Fact]
    public async Task CreateAsync_WithATitle_CreatesABlankUnpublishedPageInTheDefaultLanguage()
    {
        var (result, change) = await _site.PageEditing.CreateAsync(" Over ons ", null, DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        change.Applied.Should().BeTrue();
        change.Issues.Should().BeEmpty();
        var page = _site.Pages.Items.Should().ContainSingle().Which;
        page.Should().BeSameAs(change.Page);
        page.Published.Should().BeNull();
        page.SortOrder.Should().Be(0);
        page.Draft.ShowInNavigation.Should().BeFalse();
        page.Draft.Sections.Should().BeEmpty();
        page.Draft.Localized.Should().ContainSingle().Which.Should().Be(new KeyValuePair<string, PageLocalization>(
            "nl", new PageLocalization { Slug = "over-ons", NavigationLabel = "Over ons", MetaTitle = "Over ons", Published = true }));
        _site.Activity.Items.Should().ContainSingle().Which.Should().BeEquivalentTo(
            new { Action = ActivityActions.PageCreated, TargetType = ActivityTargets.Page, TargetId = page.Id, TargetLabel = "Over ons" });
    }

    [Fact]
    public async Task CreateAsync_AfterOtherPages_PutsTheNewPageLast()
    {
        _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "a")), sortOrder: 0));
        _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "b")), sortOrder: 4));

        var (_, change) = await _site.PageEditing.CreateAsync("Contact", null, DomainFixtures.Edit(), CancellationToken.None);

        change.Page.SortOrder.Should().Be(5);
    }

    [Fact]
    public async Task CreateAsync_WithASlug_UsesItTrimmed()
    {
        var (_, change) = await _site.PageEditing.CreateAsync("Neem contact op", " contact ", DomainFixtures.Edit(), CancellationToken.None);

        change.Page.Draft.LocalizationFor("nl")!.Slug.Should().Be("contact");
    }

    [Fact]
    public async Task CreateAsync_WithAnInvalidSlug_IsNotApplied()
    {
        var (result, change) = await _site.PageEditing.CreateAsync("Contact", "Contact Us", DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        change.Applied.Should().BeFalse();
        change.Issues.Summary().Should().Equal(Error(IssueCodes.SlugInvalid, "localized.nl.slug"));
        _site.Pages.Items.Should().BeEmpty();
        _site.Activity.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task CreateAsync_WithASlugAnotherDraftUses_IsCreatedWithAWarning()
    {
        _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "contact"))));

        var (_, change) = await _site.PageEditing.CreateAsync("Contact", null, DomainFixtures.Edit(), CancellationToken.None);

        change.Applied.Should().BeTrue();
        change.Issues.Summary().Should().Equal(Warning(IssueCodes.SlugDuplicate, "localized.nl.slug"));
    }

    [Fact]
    public async Task DuplicateAsync_UnknownPage_FailsWithNotFound()
    {
        var (result, _) = await _site.PageEditing.DuplicateAsync(Guid.CreateVersion7(), DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Page.NotFound).Should().BeTrue();
    }

    [Fact]
    public async Task DuplicateAsync_CopiesTheDraftWithNewIdsAndFreeSlugs()
    {
        var source = _site.Add(DomainFixtures.PublishedPage(
            DomainFixtures.Document(("nl", "over"), ("en", "about")).WithSections(DomainFixtures.Section("text", DomainFixtures.TextValues)),
            sortOrder: 1));
        _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "over-2")), sortOrder: 2));

        var (result, change) = await _site.PageEditing.DuplicateAsync(source.Id, DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        change.Applied.Should().BeTrue();
        var copy = change.Page;
        copy.Id.Should().NotBe(source.Id);
        copy.Published.Should().BeNull();
        copy.SortOrder.Should().Be(3);
        copy.Draft.Localized.ToDictionary(entry => entry.Key, entry => entry.Value.Slug)
            .Should().BeEquivalentTo(new Dictionary<string, string> { ["nl"] = "over-3", ["en"] = "about-2" });
        copy.Draft.Sections.Single().Id.Should().NotBe(source.Draft.Sections.Single().Id);
        source.Draft.LocalizationFor("nl")!.Slug.Should().Be("over");
        _site.Pages.Items.Should().Contain(copy);
        _site.Activity.Actions.Should().Equal(ActivityActions.PageDuplicated);
    }

    [Fact]
    public async Task DuplicateAsync_OfTheHomePage_IsAnOrdinaryPageWithANamedSlug()
    {
        var home = _site.Add(DomainFixtures.HomePage());

        var (_, change) = await _site.PageEditing.DuplicateAsync(home.Id, DomainFixtures.Edit(), CancellationToken.None);

        change.Page.IsHome.Should().BeFalse();
        change.Page.Draft.LocalizationFor("nl")!.Slug.Should().Be("home-2");
    }

    [Fact]
    public async Task DuplicateAsync_OfAPageWithASlugAtTheMaximumLength_GivesTheCopyAValidSlug()
    {
        var source = _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", new string('a', Slugs.MaxLength)))));

        var (_, change) = await _site.PageEditing.DuplicateAsync(source.Id, DomainFixtures.Edit(), CancellationToken.None);

        change.Applied.Should().BeTrue();
        Slugs.IsValid(change.Page.Draft.LocalizationFor("nl")!.Slug).Should().BeTrue();
    }

    [Fact]
    public async Task SaveDraftAsync_UnknownPage_FailsWithNotFound()
    {
        var (result, _) = await _site.PageEditing.SaveDraftAsync(
            Guid.CreateVersion7(), 1, new PageDocument(), DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Page.NotFound).Should().BeTrue();
    }

    [Fact]
    public async Task SaveDraftAsync_StaleRevision_FailsAndKeepsTheDraft()
    {
        var page = _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "over"))));

        var (result, _) = await _site.PageEditing.SaveDraftAsync(
            page.Id, page.Revision - 1, DomainFixtures.Document(("nl", "nieuw")), DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Publishing.StaleRevision).Should().BeTrue();
        page.Draft.LocalizationFor("nl")!.Slug.Should().Be("over");
    }

    [Fact]
    public async Task SaveDraftAsync_WithStructuralErrors_IsNotApplied()
    {
        var page = _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "over"))));
        var document = DomainFixtures.Document(("nl", "over")).WithSections(DomainFixtures.Section("carousel", "{}"));

        var (_, change) = await _site.PageEditing.SaveDraftAsync(page.Id, page.Revision, document, DomainFixtures.Edit(), CancellationToken.None);

        change.Applied.Should().BeFalse();
        change.Issues.Summary().Should().Equal(Error(IssueCodes.SectionUnknownType, "sections[0].type"));
        page.Revision.Should().Be(1);
        page.Draft.Sections.Should().BeEmpty();
    }

    [Fact]
    public async Task SaveDraftAsync_WithIncompleteContent_IsSavedWithWarnings()
    {
        var page = _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "over"))));
        var document = DomainFixtures.Document(("nl", "over")).WithSections(DomainFixtures.Section("text", """{ "note": "n" }"""));

        var (_, change) = await _site.PageEditing.SaveDraftAsync(page.Id, 1, document, DomainFixtures.Edit(), CancellationToken.None);

        change.Applied.Should().BeTrue();
        change.Issues.Summary().Should().Equal(Warning(IssueCodes.ValueRequired, "sections[0].values.body.nl"));
        page.Revision.Should().Be(2);
        page.Draft.Should().BeSameAs(document);
    }

    [Fact]
    public async Task DiscardAsync_UnknownPage_FailsWithNotFound()
    {
        var (result, _) = await _site.PageEditing.DiscardAsync(Guid.CreateVersion7(), DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Page.NotFound).Should().BeTrue();
    }

    [Fact]
    public async Task DiscardAsync_NeverPublished_Fails()
    {
        var page = _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "over"))));

        var (result, _) = await _site.PageEditing.DiscardAsync(page.Id, DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Publishing.NothingPublished).Should().BeTrue();
        _site.Activity.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task DiscardAsync_PublishedPage_RestoresThePublishedDocument()
    {
        var page = _site.Add(DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "over"))));
        page.SaveDraft(page.Revision, DomainFixtures.Document(("nl", "nieuw")), DomainFixtures.Edit());

        var (result, change) = await _site.PageEditing.DiscardAsync(page.Id, DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        change.Applied.Should().BeTrue();
        page.Draft.LocalizationFor("nl")!.Slug.Should().Be("over");
        _site.Activity.Actions.Should().Equal(ActivityActions.PageDiscarded);
    }

    [Fact]
    public async Task RestoreVersionAsync_UnknownPage_FailsWithNotFound()
    {
        var (result, _) = await _site.PageEditing.RestoreVersionAsync(Guid.CreateVersion7(), 1, DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Page.NotFound).Should().BeTrue();
    }

    [Fact]
    public async Task RestoreVersionAsync_UnknownVersion_FailsWithVersionNotFound()
    {
        var page = _site.Add(DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "over"))));

        var (result, _) = await _site.PageEditing.RestoreVersionAsync(page.Id, 9, DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Publishing.VersionNotFound).Should().BeTrue();
    }

    [Fact]
    public async Task RestoreVersionAsync_CopiesTheVersionIntoTheDraft()
    {
        var page = _site.Add(DomainFixtures.PublishedPage(DomainFixtures.Document(("nl", "over"))));
        _site.Pages.AddVersion(PageVersion.Create(page, 1, DomainFixtures.Edit()));
        page.SaveDraft(page.Revision, DomainFixtures.Document(("nl", "nieuw")), DomainFixtures.Edit());
        page.Publish(DomainFixtures.Edit());

        var (result, change) = await _site.PageEditing.RestoreVersionAsync(page.Id, 1, DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        change.Applied.Should().BeTrue();
        page.Draft.LocalizationFor("nl")!.Slug.Should().Be("over");
        page.Published!.LocalizationFor("nl")!.Slug.Should().Be("nieuw");
        _site.Activity.Actions.Should().Equal(ActivityActions.PageRestored);
    }
}
