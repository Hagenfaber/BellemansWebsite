using System.Text.Json;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Languages;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Publishing;
using Brickhouse.Domain.Redirects;
using Brickhouse.Domain.Site;
using JV.ResultUtilities;

namespace Brickhouse.Domain.Tests.Fixtures;

/// <summary>Valid domain objects for tests; each parameter overrides one field.</summary>
public static class DomainFixtures
{
    public const string Editor = "editor";

    /// <summary>Complete values of the test library's <c>text</c> section.</summary>
    public const string TextValues = """{ "body": { "nl": "Hallo" }, "note": "Noot" }""";

    public static readonly DateTime Now = new(2026, 12, 4, 12, 0, 0, DateTimeKind.Utc);

    public static Edit Edit(DateTime? at = null) => new(Editor, at ?? Now);

    public static JsonElement Json(string json)
    {
        using var document = JsonDocument.Parse(json);
        return document.RootElement.Clone();
    }

    public static Language Language(string code = "nl", string name = "Nederlands", bool isDefault = false, bool isPublished = false)
    {
        var language = Created(Domain.Languages.Language.Create(code, name, Now));
        if (isDefault)
        {
            language.MakeDefault(Now);
        }

        if (isPublished)
        {
            language.Publish(Now);
        }

        return language;
    }

    /// <summary>Dutch (the default), English (published) and German (not published).</summary>
    public static IReadOnlyList<Language> SiteLanguages() =>
    [
        Language("nl", "Nederlands", isDefault: true), Language("en", "English", isPublished: true), Language("de", "Deutsch"),
    ];

    /// <summary>A snapshot of the <see cref="SiteLanguages"/> with the given pages, media and globals.</summary>
    public static SiteSnapshot Snapshot(
        SiteMode mode = SiteMode.Published,
        IReadOnlyList<SitePage>? pages = null,
        IReadOnlyList<MediaAsset>? media = null,
        GlobalsDocument? globals = null) => new()
        {
            Mode = mode,
            Languages = SiteLanguages(),
            Pages = pages ?? [],
            Globals = globals ?? new GlobalsDocument(),
            Media = (media ?? []).ToDictionary(asset => asset.Id),
        };

    public static PageLocalization Localization(string slug, bool published = true, string? label = null) =>
        new() { Slug = slug, NavigationLabel = label, Published = published };

    /// <summary>A document published in every given language at the given slug.</summary>
    public static PageDocument Document(params (string Language, string Slug)[] slugs) => new()
    {
        Localized = slugs.ToDictionary(entry => entry.Language, entry => Localization(entry.Slug)),
    };

    public static PageDocument WithSections(this PageDocument document, params Section[] sections) =>
        document with { Sections = sections };

    public static Section Section(string type, string values, bool hidden = false) =>
        new() { Id = Guid.CreateVersion7(), Type = type, Values = Json(values), Hidden = hidden };

    public static Page Page(PageDocument draft, int sortOrder = 0) => Domain.Pages.Page.Create(draft, sortOrder, Edit());

    public static Page PublishedPage(PageDocument document, int sortOrder = 0)
    {
        var page = Page(document, sortOrder);
        page.Publish(Edit());
        return page;
    }

    /// <summary>A post's document published in every given language at the given slug, dated <paramref name="date"/>.</summary>
    public static PageDocument PostDocument(DateOnly date, params (string Language, string Slug)[] slugs) =>
        Document(slugs) with { Post = new PostMetadata(date, CoverImage: null) };

    public static Page Post(Page blog, PageDocument draft) => Domain.Pages.Page.CreatePost(blog.Id, draft, Edit());

    public static Page PublishedPost(Page blog, PageDocument document)
    {
        var post = Post(blog, document);
        post.Publish(Edit(), blog);
        return post;
    }

    /// <summary>The home page, published in Dutch unless another document is given.</summary>
    public static Page HomePage(PageDocument? document = null) =>
        Domain.Pages.Page.CreateSeeded(Guid.CreateVersion7(), isHome: true, sortOrder: 0, document ?? Document(("nl", "")), Edit());

    public static MediaAsset Image(int width = 1000, IReadOnlyDictionary<string, string?>? alt = null, Guid? id = null)
    {
        var assetId = id ?? Guid.CreateVersion7();
        var file = new MediaFile(
            assetId, MediaFileType.Jpeg, 2048, width, width / 2, MediaWidths.For(width), MediaKeys.ImageOriginal(assetId, "jpg"));
        return Created(MediaAsset.Create(file, Details("photo.jpg", alt), Edit()));
    }

    public static MediaAsset Video(Guid? id = null)
    {
        var assetId = id ?? Guid.CreateVersion7();
        var file = new MediaFile(assetId, MediaFileType.Mp4, 4096, null, null, [], MediaKeys.Video(assetId, "clip.mp4"));
        return Created(MediaAsset.Create(file, Details("clip.mp4"), Edit()));
    }

    public static MediaDetails Details(string fileName = "photo.jpg", IReadOnlyDictionary<string, string?>? alt = null) =>
        new(fileName, MediaAsset.DefaultFocal, MediaAsset.DefaultFocal, alt ?? new Dictionary<string, string?>());

    public static Redirect Redirect(string from, string to, int statusCode = Domain.Redirects.Redirect.Permanent, bool automatic = false) =>
        Created(Domain.Redirects.Redirect.Create(new RedirectRule(from, to, statusCode), automatic, Edit()));

    private static T Created<T>(Result<T> result)
    {
        var (outcome, value) = result;
        if (outcome.IsFailure)
        {
            throw new InvalidOperationException(
                $"Fixture is invalid: {string.Join(", ", outcome.ValidationMessages.Select(message => message.TranslationKey))}");
        }

        return value;
    }
}
