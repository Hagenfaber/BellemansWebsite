using Brickhouse.Domain.Activity;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Export;
using Brickhouse.Domain.Globals;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Redirects;
using Brickhouse.Domain.Search;
using Brickhouse.Domain.Seeding;
using Brickhouse.Domain.Site;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Time.Testing;

namespace Brickhouse.Domain.Tests.Fixtures;

/// <summary>
/// A site held in memory: every repository, the media storage, a fake image processor and a clock,
/// with the domain services wired to them and to the test section library.
/// </summary>
public sealed class InMemorySite
{
    public const string MediaBaseUrl = "https://media.test/bucket";

    public InMemoryLanguageRepository Languages { get; } = new();
    public InMemoryPageRepository Pages { get; } = new();
    public InMemoryGlobalsRepository Globals { get; } = new();
    public InMemoryMediaRepository Media { get; } = new();
    public InMemoryRedirectRepository Redirects { get; } = new();
    public InMemoryActivityRepository Activity { get; } = new();
    public InMemoryMediaStorage Storage { get; } = new();
    public FakeImageProcessor ImageProcessor { get; } = new();
    public RecordingSearchEngineNotifier SearchEngines { get; } = new();
    public FakeTimeProvider Time { get; } = new(new DateTimeOffset(DomainFixtures.Now));
    public MediaUrls MediaUrls { get; } = new(Options.Create(new MediaOptions { PublicBaseUrl = MediaBaseUrl + "/" }));

    public DocumentValidator Validator => new(TestContentModel.Provider);
    public DocumentValidationContextFactory Contexts => new(Languages, Media, Pages);
    public PageEditingService PageEditing => new(Pages, Validator, Contexts, new ActivityLog(Activity));
    public PagePublishingService PagePublishing => new(Pages, Validator, Contexts, new RedirectAutomation(Redirects), new ActivityLog(Activity), SearchEngines);
    public PageStructureService PageStructure => new(Pages, Contexts, new RedirectAutomation(Redirects), new ActivityLog(Activity), SearchEngines);
    public GlobalsService GlobalsService => new(Globals, Validator, Contexts, new ActivityLog(Activity));
    public MediaUsageFinder UsageFinder => new(Pages, Globals, Languages, TestContentModel.Provider);
    public MediaService MediaService => new(Media, Storage, ImageProcessor, UsageFinder, new ActivityLog(Activity));
    public RedirectService RedirectService => new(Redirects, Pages, Languages, new ActivityLog(Activity));
    public SiteSnapshotLoader SnapshotLoader => new(Languages, Pages, Globals, Media);
    public SiteRenderer Renderer => new(TestContentModel.Provider, MediaUrls);
    public RouteResolver RouteResolver => new(SnapshotLoader, Renderer, Pages, Redirects, Time);
    public SiteExporter Exporter => new(Languages, Globals, Pages, Redirects, Media, MediaUrls, Time);
    public ContentSeeder Seeder => new(Languages, Media, Storage, MediaService, Pages, Globals, Redirects, Validator, Contexts, Time);

    /// <summary>A site with <see cref="DomainFixtures.SiteLanguages"/>.</summary>
    public static InMemorySite WithLanguages()
    {
        var site = new InMemorySite();
        site.Languages.Items.AddRange(DomainFixtures.SiteLanguages());
        return site;
    }

    public Page Add(Page page)
    {
        Pages.Save(page);
        return page;
    }

    public MediaAsset Add(MediaAsset asset)
    {
        Media.Save(asset);
        return asset;
    }

    public Redirect Add(Redirect redirect)
    {
        Redirects.Save(redirect);
        return redirect;
    }

    public SiteGlobals AddGlobals(GlobalsDocument document, bool publish = true)
    {
        var globals = SiteGlobals.Create(document, DomainFixtures.Edit());
        if (publish)
        {
            globals.Publish(DomainFixtures.Edit());
        }

        Globals.Save(globals);
        return globals;
    }

    public Task<DocumentValidationContext> ContextAsync() => Contexts.CreateAsync(CancellationToken.None);

    public Task<SiteSnapshot> SnapshotAsync(SiteMode mode = SiteMode.Published) => SnapshotLoader.LoadAsync(mode, CancellationToken.None);
}
