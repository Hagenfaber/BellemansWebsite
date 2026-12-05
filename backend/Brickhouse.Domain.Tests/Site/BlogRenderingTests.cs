using System.Text.Json.Nodes;
using AwesomeAssertions;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Site;
using Brickhouse.Domain.Tests.Fixtures;

namespace Brickhouse.Domain.Tests.Site;

/// <summary>How the site shows a blog: post pages, postList sections, the navigation, the sitemap and the feed.</summary>
public class BlogRenderingTests
{
    private readonly InMemorySite _site = InMemorySite.WithLanguages();
    private readonly Page _home;
    private readonly Page _blog;
    private readonly Page _older;
    private readonly Page _newer;
    private readonly MediaAsset _cover;

    public BlogRenderingTests()
    {
        _cover = _site.Add(DomainFixtures.Image());
        _home = _site.Add(DomainFixtures.HomePage(DomainFixtures.Document(("nl", ""), ("en", "")).WithSections(
            DomainFixtures.Section("postList", """{ "title": { "nl": "Laatste" }, "limit": 1 }"""))));
        _blog = _site.Add(DomainFixtures.PublishedPage(
            (DomainFixtures.Document(("nl", "blog"), ("en", "news")) with { ShowInNavigation = true })
                .WithSections(DomainFixtures.Section("postList", "{}")),
            sortOrder: 1));
        _older = _site.Add(DomainFixtures.PublishedPost(_blog, Post(new DateOnly(2025, 1, 15), "Ouder", ("nl", "ouder"), ("en", "older")) with
        {
            Post = new PostMetadata(new DateOnly(2025, 1, 15), new ImageReference(_cover.Id, "Omslag")),
        }));
        _newer = _site.Add(DomainFixtures.PublishedPost(_blog, Post(new DateOnly(2025, 3, 1), "Nieuwer", ("nl", "nieuwer"))));
        _site.Add(DomainFixtures.Post(_blog, Post(new DateOnly(2026, 1, 1), "Concept", ("nl", "concept"))));
    }

    [Fact]
    public async Task ResolveAsync_PostPath_IsThePostWithItsBlogPage()
    {
        var outcome = await ResolveAsync("/en/news/older");

        var page = outcome.Should().BeOfType<RouteOutcome.ToPage>().Which.Page;
        page.Should().BeEquivalentTo(new { Id = _older.Id, Kind = PageKind.Post, Path = "/en/news/older", DateModified = DomainFixtures.Now });
        page.Post!.Date.Should().Be(new DateOnly(2025, 1, 15));
        page.Post.Blog.Should().Be(new BlogLinkView(_blog.Id, "blog", "/en/news"));
        page.Post.CoverImage!["alt"]!.GetValue<string>().Should().Be("Omslag");
        page.Alternates.Should().Equal(new AlternateView("nl", "/blog/ouder"), new AlternateView("en", "/en/news/older"));
    }

    [Theory]
    [InlineData("/blog/onbekend")]
    [InlineData("/blog/concept")]
    [InlineData("/en/news/nieuwer")]
    [InlineData("/ouder")]
    [InlineData("/blog/ouder/meer")]
    [InlineData("/news/older")]
    public async Task ResolveAsync_AnythingButALivePostPath_IsNotFound(string path)
    {
        (await ResolveAsync(path)).Should().BeOfType<RouteOutcome.NotFound>();
    }

    [Fact]
    public async Task ResolveAsync_InPreview_FindsADraftPost()
    {
        var outcome = await _site.RouteResolver.ResolveAsync("/blog/concept", SiteMode.Preview, CancellationToken.None);

        outcome.Should().BeOfType<RouteOutcome.ToPage>().Which.Page.Path.Should().Be("/blog/concept");
    }

    [Fact]
    public async Task BuildPage_Page_HasNoPostAndIsAPage()
    {
        var page = Page(await _site.SnapshotAsync(), _blog, "nl");

        page.Kind.Should().Be(PageKind.Page);
        page.Post.Should().BeNull();
    }

    [Fact]
    public async Task BuildPage_PostListOnTheBlogPage_ListsItsLivePostsNewestFirst()
    {
        var page = Page(await _site.SnapshotAsync(), _blog, "nl");

        var posts = PostsOf(page);
        posts.Select(post => post["path"]!.GetValue<string>()).Should().Equal("/blog/nieuwer", "/blog/ouder");
        posts[0].ToJsonString().Should().Be(new JsonObject
        {
            ["id"] = _newer.Id,
            ["title"] = "Nieuwer",
            ["path"] = "/blog/nieuwer",
            ["date"] = "2025-03-01",
            ["excerpt"] = "Over nieuwer",
            ["coverImage"] = null,
        }.ToJsonString());
        posts[1]["coverImage"]!["mediaId"]!.GetValue<Guid>().Should().Be(_cover.Id);
    }

    [Fact]
    public async Task BuildPage_PostListInALanguage_ListsThePostsLiveInIt()
    {
        var page = Page(await _site.SnapshotAsync(), _blog, "en");

        PostsOf(page).Select(post => post["path"]!.GetValue<string>()).Should().Equal("/en/news/older");
    }

    [Fact]
    public async Task BuildPage_PostListElsewhere_ListsThePostsOfTheSiteUpToItsLimit()
    {
        var page = Page(await _site.SnapshotAsync(), _home, "nl");

        PostsOf(page).Select(post => post["id"]!.GetValue<Guid>()).Should().Equal(_newer.Id);
    }

    [Fact]
    public async Task BuildPage_ExcerptFallsBackToTheMetaDescription()
    {
        _newer.SaveDraft(_newer.Revision, _newer.Draft with
        {
            Localized = new Dictionary<string, PageLocalization>
            {
                ["nl"] = _newer.Draft.LocalizationFor("nl")! with { Excerpt = null, MetaDescription = "Beschrijving" },
            },
        }, DomainFixtures.Edit());
        _newer.Publish(DomainFixtures.Edit(), _blog);

        var page = Page(await _site.SnapshotAsync(), _blog, "nl");

        PostsOf(page)[0]["excerpt"]!.GetValue<string>().Should().Be("Beschrijving");
    }

    [Fact]
    public async Task BuildSite_NavigationNeverShowsPosts()
    {
        _older.SaveDraft(_older.Revision, _older.Draft with { ShowInNavigation = true }, DomainFixtures.Edit());
        _older.Publish(DomainFixtures.Edit(), _blog);

        var site = _site.Renderer.BuildSite(await _site.SnapshotAsync(), "nl")!;

        site.Navigation.Select(item => item.PageId).Should().Equal(_blog.Id);
    }

    [Fact]
    public async Task BuildSitemap_ListsThePagesThenTheLivePostsNewestFirst()
    {
        var sitemap = _site.Renderer.BuildSitemap(await _site.SnapshotAsync());

        sitemap.Select(entry => entry.PageId).Should().Equal(_home.Id, _blog.Id, _newer.Id, _older.Id);
        sitemap.Single(entry => entry.PageId == _older.Id).Urls.Should().Equal(
            new AlternateView("nl", "/blog/ouder"), new AlternateView("en", "/en/news/older"));
    }

    [Fact]
    public async Task BuildSitemap_PostOfAnUnpublishedBlogPage_IsNotListed()
    {
        var blog = _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "nieuws")), sortOrder: 2));
        var post = _site.Add(DomainFixtures.PublishedPost(blog, Post(new DateOnly(2025, 6, 1), "Los", ("nl", "los"))));

        var sitemap = _site.Renderer.BuildSitemap(await _site.SnapshotAsync());

        sitemap.Should().NotContain(entry => entry.PageId == post.Id);
    }

    [Fact]
    public async Task BuildFeed_ListsTheLivePostsOfTheLanguageWithTheSiteName()
    {
        _site.AddGlobals(new GlobalsDocument { Values = DomainFixtures.Json("""{ "siteName": { "nl": "Voorbeeld" } }""") });

        var feed = _site.Renderer.BuildFeed(await _site.SnapshotAsync(), "en")!;

        feed.Should().BeEquivalentTo(new { Language = "en", Title = "Voorbeeld", Path = "/en" });
        feed.Posts.Select(post => post.Path).Should().Equal("/en/news/older");
    }

    [Fact]
    public async Task BuildFeed_LanguageVisitorsCannotSee_IsNull()
    {
        _site.Renderer.BuildFeed(await _site.SnapshotAsync(), "de").Should().BeNull();
    }

    private Task<RouteOutcome> ResolveAsync(string path) =>
        _site.RouteResolver.ResolveAsync(path, SiteMode.Published, CancellationToken.None);

    private PageView Page(SiteSnapshot snapshot, Page page, string language) =>
        _site.Renderer.BuildPage(snapshot, snapshot.FindPage(page.Id)!, language);

    private static List<JsonNode> PostsOf(PageView page) =>
        [.. page.Sections.Single(section => section.Type == PostLists.SectionType).Values[PostLists.PostsField]!.AsArray().OfType<JsonNode>()];

    private static PageDocument Post(DateOnly date, string title, params (string Language, string Slug)[] slugs) => new()
    {
        Post = new PostMetadata(date, CoverImage: null),
        Localized = slugs.ToDictionary(
            entry => entry.Language,
            entry => DomainFixtures.Localization(entry.Slug, label: title) with { Excerpt = $"Over {title.ToLowerInvariant()}" }),
    };
}
