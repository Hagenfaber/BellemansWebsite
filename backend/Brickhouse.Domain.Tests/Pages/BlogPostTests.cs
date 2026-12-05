using AwesomeAssertions;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Redirects;
using Brickhouse.Domain.Tests.Fixtures;
using Shared.Domain;
using static Brickhouse.Domain.Tests.Fixtures.IssueSummary;

namespace Brickhouse.Domain.Tests.Pages;

/// <summary>Posts: pages of kind post that live under their blog page's path.</summary>
public class BlogPostTests
{
    private static readonly DateOnly Date = new(2025, 1, 15);
    private readonly InMemorySite _site = InMemorySite.WithLanguages();
    private readonly Page _blog;

    public BlogPostTests()
    {
        _site.Add(DomainFixtures.HomePage(DomainFixtures.Document(("nl", ""), ("en", ""))));
        _blog = _site.Add(DomainFixtures.PublishedPage(Complete(("nl", "blog"), ("en", "news")), sortOrder: 1));
    }

    [Fact]
    public async Task CreateAsync_Post_IsADatedPostOfTheBlogPageOutsideThePageOrder()
    {
        var request = new NewPage("Mijn artikel", null, PageKind.Post, _blog.Id);

        var (result, change) = await _site.PageEditing.CreateAsync(request, DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        var post = change.Page;
        post.Should().BeEquivalentTo(new { Kind = PageKind.Post, ParentId = (Guid?)_blog.Id, SortOrder = 0, IsPost = true });
        post.Draft.Post.Should().Be(new PostMetadata(DateOnly.FromDateTime(DomainFixtures.Now), null));
        post.Draft.ShowInNavigation.Should().BeFalse();
        post.Draft.LocalizationFor("nl").Should().BeEquivalentTo(new { Slug = "mijn-artikel", NavigationLabel = "Mijn artikel", MetaTitle = "Mijn artikel" });
        _site.Pages.Items.Should().Contain(post);
    }

    [Fact]
    public async Task CreateAsync_PostWithADate_KeepsIt()
    {
        var request = new NewPage("Mijn artikel", "artikel", PageKind.Post, _blog.Id, Date);

        var (_, change) = await _site.PageEditing.CreateAsync(request, DomainFixtures.Edit(), CancellationToken.None);

        change.Page.Draft.Post!.Date.Should().Be(Date);
    }

    [Fact]
    public async Task CreateAsync_PostUnderHomeAPostOrNothing_IsRefused()
    {
        var home = _site.Pages.Items.Single(page => page.IsHome);
        var post = _site.Add(DomainFixtures.Post(_blog, CompletePost(("nl", "een"))));

        foreach (var parentId in new Guid?[] { home.Id, post.Id, Guid.CreateVersion7(), null })
        {
            var request = new NewPage("Artikel", null, PageKind.Post, parentId);

            var (result, _) = await _site.PageEditing.CreateAsync(request, DomainFixtures.Edit(), CancellationToken.None);

            result.HasError(ValidationKeys.Page.BlogPageInvalid).Should().BeTrue();
        }
    }

    [Fact]
    public async Task CreateAsync_PageWithAParent_IsRefused()
    {
        var request = new NewPage("Pagina", null, PageKind.Page, _blog.Id);

        var (result, _) = await _site.PageEditing.CreateAsync(request, DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Page.ParentNotAllowed).Should().BeTrue();
    }

    [Fact]
    public async Task CreateAsync_Page_GetsTheNextPageOrderIgnoringPosts()
    {
        _site.Add(DomainFixtures.Post(_blog, CompletePost(("nl", "een"))));

        var (_, change) = await _site.PageEditing.CreateAsync("Nieuw", null, DomainFixtures.Edit(), CancellationToken.None);

        change.Page.SortOrder.Should().Be(2);
    }

    [Fact]
    public async Task DuplicateAsync_Post_StaysAPostOfTheBlogPageWithASlugFreeAmongItsPosts()
    {
        var post = _site.Add(DomainFixtures.Post(_blog, CompletePost(("nl", "blog"))));

        var (_, change) = await _site.PageEditing.DuplicateAsync(post.Id, DomainFixtures.Edit(), CancellationToken.None);

        change.Page.Should().BeEquivalentTo(new { Kind = PageKind.Post, ParentId = (Guid?)_blog.Id });
        change.Page.Draft.LocalizationFor("nl")!.Slug.Should().Be("blog-2");
    }

    [Fact]
    public async Task PublishAsync_Post_LivesUnderItsBlogPageInEveryLanguageItShares()
    {
        var post = _site.Add(DomainFixtures.Post(_blog, CompletePost(("nl", "artikel"), ("en", "article"), ("de", "artikel"))));

        var (_, change) = await _site.PagePublishing.PublishAsync(post.Id, DomainFixtures.Edit(), CancellationToken.None);

        change.Applied.Should().BeTrue();
        post.RouteKeys().Should().BeEquivalentTo([new RouteKey("nl", "blog/artikel"), new RouteKey("en", "news/article")]);
        _site.SearchEngines.Paths.Should().BeEquivalentTo("/blog/artikel", "/en/news/article");
    }

    [Fact]
    public async Task PublishAsync_PostWithTheSlugOfAPage_IsFine()
    {
        var post = _site.Add(DomainFixtures.Post(_blog, CompletePost(("nl", "blog"))));

        var (_, change) = await _site.PagePublishing.PublishAsync(post.Id, DomainFixtures.Edit(), CancellationToken.None);

        change.Applied.Should().BeTrue();
        post.RouteKeys().Should().Equal(new RouteKey("nl", "blog/blog"));
    }

    [Fact]
    public async Task PublishAsync_PostWithTheSlugOfALivePostOfTheSameBlog_IsRefused()
    {
        _site.Add(DomainFixtures.PublishedPost(_blog, CompletePost(("nl", "artikel"))));
        var post = _site.Add(DomainFixtures.Post(_blog, CompletePost(("nl", "artikel"))));

        var (_, change) = await _site.PagePublishing.PublishAsync(post.Id, DomainFixtures.Edit(), CancellationToken.None);

        change.Applied.Should().BeFalse();
        change.Issues.Summary().Should().Equal(Error(IssueCodes.SlugDuplicate, "localized.nl.slug"));
    }

    [Fact]
    public async Task PublishAsync_PostWithTheSlugOfAPostOfAnotherBlog_IsFine()
    {
        var other = _site.Add(DomainFixtures.PublishedPage(Complete(("nl", "nieuws")), sortOrder: 2));
        _site.Add(DomainFixtures.PublishedPost(other, CompletePost(("nl", "artikel"))));
        var post = _site.Add(DomainFixtures.Post(_blog, CompletePost(("nl", "artikel"))));

        var (_, change) = await _site.PagePublishing.PublishAsync(post.Id, DomainFixtures.Edit(), CancellationToken.None);

        change.Applied.Should().BeTrue();
    }

    [Fact]
    public async Task PublishAsync_PostWithoutADate_IsRefused()
    {
        var post = _site.Add(DomainFixtures.Post(_blog, Complete(("nl", "artikel"))));

        var (_, change) = await _site.PagePublishing.PublishAsync(post.Id, DomainFixtures.Edit(), CancellationToken.None);

        change.Applied.Should().BeFalse();
        change.Issues.Summary().Should().Equal(Error(IssueCodes.PostDateRequired, "post.date"));
    }

    [Fact]
    public async Task PublishAsync_BlogPageWithANewSlug_MovesItsPostsAndRedirectsTheirOldPaths()
    {
        var post = _site.Add(DomainFixtures.PublishedPost(_blog, CompletePost(("nl", "artikel"), ("en", "article"))));
        _site.Add(DomainFixtures.Redirect("/wiki", "/blog/artikel"));
        _blog.SaveDraft(_blog.Revision, Complete(("nl", "artikels"), ("en", "news")), DomainFixtures.Edit());

        await _site.PagePublishing.PublishAsync(_blog.Id, DomainFixtures.Edit(), CancellationToken.None);

        post.RouteKeys().Should().BeEquivalentTo([new RouteKey("nl", "artikels/artikel"), new RouteKey("en", "news/article")]);
        _site.Redirects.Items.Select(redirect => (redirect.FromPath, redirect.ToPath)).Should().BeEquivalentTo(
        [
            ("/wiki", "/artikels/artikel"), ("/blog", "/artikels"), ("/blog/artikel", "/artikels/artikel"),
        ]);
        _site.SearchEngines.Paths.Should().BeEquivalentTo("/blog", "/artikels", "/en/news", "/blog/artikel", "/artikels/artikel", "/en/news/article");
    }

    [Fact]
    public async Task PublishAsync_BlogPageWithdrawnFromALanguage_TakesItsPostsOfflineThere()
    {
        var post = _site.Add(DomainFixtures.PublishedPost(_blog, CompletePost(("nl", "artikel"), ("en", "article"))));
        _blog.SaveDraft(_blog.Revision, Complete(("nl", "blog")), DomainFixtures.Edit());

        await _site.PagePublishing.PublishAsync(_blog.Id, DomainFixtures.Edit(), CancellationToken.None);

        post.RouteKeys().Should().Equal(new RouteKey("nl", "blog/artikel"));
        _site.Redirects.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task PublishAsync_PostBeforeItsBlogPage_GoesLiveWithTheBlogPage()
    {
        var blog = _site.Add(DomainFixtures.Page(Complete(("nl", "nieuws")), sortOrder: 2));
        var post = _site.Add(DomainFixtures.Post(blog, CompletePost(("nl", "artikel"))));

        await _site.PagePublishing.PublishAsync(post.Id, DomainFixtures.Edit(), CancellationToken.None);
        post.RouteKeys().Should().BeEmpty();

        await _site.PagePublishing.PublishAsync(blog.Id, DomainFixtures.Edit(), CancellationToken.None);
        post.RouteKeys().Should().Equal(new RouteKey("nl", "nieuws/artikel"));
    }

    [Fact]
    public async Task DeleteAsync_BlogPageWithPosts_IsRefused()
    {
        _site.Add(DomainFixtures.Post(_blog, CompletePost(("nl", "een"))));
        _site.Add(DomainFixtures.Post(_blog, CompletePost(("nl", "twee"))));

        var result = await _site.PageStructure.DeleteAsync(_blog.Id, null, DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Page.HasPosts).Should().BeTrue();
        _site.Pages.Items.Should().Contain(_blog);
    }

    [Fact]
    public async Task DeleteAsync_PostWithARedirectTarget_RedirectsItsPaths()
    {
        var post = _site.Add(DomainFixtures.PublishedPost(_blog, CompletePost(("nl", "artikel"), ("en", "article"))));

        var result = await _site.PageStructure.DeleteAsync(post.Id, _blog.Id, DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        _site.Redirects.Items.Select(redirect => (redirect.FromPath, redirect.ToPath)).Should().BeEquivalentTo(
            [("/blog/artikel", "/blog"), ("/en/news/article", "/en/news")]);
    }

    [Fact]
    public async Task ReorderAsync_NamesThePagesOnly()
    {
        var home = _site.Pages.Items.Single(page => page.IsHome);
        var post = _site.Add(DomainFixtures.Post(_blog, CompletePost(("nl", "een"))));

        var withPost = await _site.PageStructure.ReorderAsync([_blog.Id, home.Id, post.Id], DomainFixtures.Edit(), CancellationToken.None);
        var pagesOnly = await _site.PageStructure.ReorderAsync([_blog.Id, home.Id], DomainFixtures.Edit(), CancellationToken.None);

        withPost.HasError(ValidationKeys.Page.OrderMismatch).Should().BeTrue();
        pagesOnly.IsSuccessful.Should().BeTrue();
        (_blog.SortOrder, home.SortOrder, post.SortOrder).Should().Be((0, 1, 0));
    }

    [Fact]
    public async Task PublishAsync_RedirectFromAPostPathThatGoesLive_IsRemoved()
    {
        _site.Add(DomainFixtures.Redirect("/blog/artikel", "/blog", Redirect.Temporary));
        var post = _site.Add(DomainFixtures.Post(_blog, CompletePost(("nl", "artikel"))));

        await _site.PagePublishing.PublishAsync(post.Id, DomainFixtures.Edit(), CancellationToken.None);

        _site.Redirects.Items.Should().BeEmpty();
    }

    private static PageDocument Complete(params (string Language, string Slug)[] slugs) =>
        DomainFixtures.Document(slugs).WithSections(DomainFixtures.Section("text", DomainFixtures.TextValues));

    private static PageDocument CompletePost(params (string Language, string Slug)[] slugs) =>
        DomainFixtures.PostDocument(Date, slugs).WithSections(DomainFixtures.Section("text", DomainFixtures.TextValues));
}
