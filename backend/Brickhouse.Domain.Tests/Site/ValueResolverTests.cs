using System.Text.Json.Nodes;
using AwesomeAssertions;
using Brickhouse.Domain.ContentModel;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Site;
using Brickhouse.Domain.Tests.Fixtures;
using Microsoft.Extensions.Options;

namespace Brickhouse.Domain.Tests.Site;

/// <summary>Values resolved for English on a site whose default is Dutch.</summary>
public class ValueResolverTests
{
    private const string Base = InMemorySite.MediaBaseUrl;

    private static readonly MediaAsset Photo =
        DomainFixtures.Image(width: 700, alt: new Dictionary<string, string?> { ["nl"] = "Foto", ["en"] = "Photo" });

    private static readonly MediaAsset DutchAltPhoto = DomainFixtures.Image(alt: new Dictionary<string, string?> { ["nl"] = "Alleen Nederlands" });
    private static readonly MediaAsset Logo = DomainFixtures.Image(width: 200);
    private static readonly MediaAsset Clip = DomainFixtures.Video();
    private static readonly SitePage About = new(Guid.CreateVersion7(), false, 1, DomainFixtures.Document(("nl", "over"), ("en", "about")), DomainFixtures.Now);
    private static readonly SitePage DutchOnly = new(Guid.CreateVersion7(), false, 2, DomainFixtures.Document(("nl", "alleen")), DomainFixtures.Now);

    private static readonly SiteSnapshot Snapshot =
        DomainFixtures.Snapshot(pages: [About, DutchOnly], media: [Photo, DutchAltPhoto, Logo, Clip]);

    private static readonly MediaUrls Urls = new(Options.Create(new MediaOptions { PublicBaseUrl = Base }));

    [Fact]
    public void Text_InTheLanguage_IsThatText()
    {
        Hero("""{ "title": { "nl": "Welkom", "en": "Welcome" } }""")["title"]!.GetValue<string>().Should().Be("Welcome");
    }

    [Theory]
    [InlineData("""{ "nl": "Welkom" }""")]
    [InlineData("""{ "nl": "Welkom", "en": "" }""")]
    [InlineData("""{ "nl": "Welkom", "en": "   " }""")]
    [InlineData("""{ "nl": "Welkom", "en": null }""")]
    public void Text_MissingOrEmptyInTheLanguage_FallsBackToTheDefaultLanguage(string title)
    {
        Hero($$"""{ "title": {{title}} }""")["title"]!.GetValue<string>().Should().Be("Welkom");
    }

    [Fact]
    public void StringKinds_WithoutAnyValue_AreEmptyText()
    {
        var resolved = Hero("{}");

        resolved["title"]!.GetValue<string>().Should().BeEmpty();
        resolved["intro"]!.GetValue<string>().Should().BeEmpty();
        resolved["body"]!.GetValue<string>().Should().BeEmpty();
    }

    [Fact]
    public void EveryField_IsResolvedEvenWhenAbsent()
    {
        Hero("{}").Select(property => property.Key).Should().Equal(TestContentModel.FieldsOf("hero").Select(field => field.Name));
    }

    [Fact]
    public void Defaults_FillEmptyValues()
    {
        var hero = Hero("{}");
        var globals = Resolve("""{ "tagline": { "en": "" } }""", TestContentModel.Definition.Globals.Fields);

        hero["layout"]!.GetValue<string>().Should().Be("wide");
        hero["columns"]!.GetValue<double>().Should().Be(3);
        globals["tagline"]!.GetValue<string>().Should().Be("Your tagline");
        globals["primary"]!.GetValue<string>().Should().Be("#112233");
    }

    [Fact]
    public void Defaults_DoNotReplaceAValue()
    {
        var hero = Hero("""{ "layout": "narrow", "columns": 2 }""");

        hero["layout"]!.GetValue<string>().Should().Be("narrow");
        hero["columns"]!.GetValue<double>().Should().Be(2);
    }

    [Fact]
    public void OptionsAndColours_AreTheirRawString()
    {
        var hero = Hero("""{ "icon": "arrow-right", "accent": "#abcdef" }""");

        hero["icon"]!.GetValue<string>().Should().Be("arrow-right");
        hero["accent"]!.GetValue<string>().Should().Be("#abcdef");
    }

    [Fact]
    public void ValuesOfTheWrongKind_ResolveToNothing()
    {
        var hero = Hero("""{ "icon": 5, "opacity": "0.5", "accent": null, "dark": "true" }""");

        hero["icon"].Should().BeNull();
        hero["opacity"].Should().BeNull();
        hero["accent"].Should().BeNull();
        hero["dark"]!.GetValue<bool>().Should().BeFalse();
    }

    [Theory]
    [InlineData("true", true)]
    [InlineData("false", false)]
    public void Boolean_IsItsValue(string value, bool expected)
    {
        Hero($$"""{ "dark": {{value}} }""")["dark"]!.GetValue<bool>().Should().Be(expected);
    }

    [Fact]
    public void Number_IsItsValue()
    {
        Hero("""{ "opacity": 0.3 }""")["opacity"]!.GetValue<double>().Should().Be(0.3);
    }

    [Fact]
    public void Image_HasItsUrlsSizeAltAndFocalPoint()
    {
        var image = Hero($$"""{ "image": { "en": { "mediaId": "{{Photo.Id}}", "alt": "A view" } } }""")["image"];

        image!.ToJsonString().Should().Be(
            $$"""{"mediaId":"{{Photo.Id}}","url":"{{Base}}/images/{{Photo.Id}}/640.webp","srcset":"{{Base}}/images/{{Photo.Id}}/320.webp 320w, {{Base}}/images/{{Photo.Id}}/640.webp 640w","width":700,"height":350,"alt":"A view","focalX":0.5,"focalY":0.5}""");
    }

    [Fact]
    public void Image_WithoutVariants_IsTheOriginalWithAnEmptySrcset()
    {
        var image = Hero($$"""{ "image": { "nl": { "mediaId": "{{Logo.Id}}" } } }""")["image"]!;

        image["url"]!.GetValue<string>().Should().Be($"{Base}/images/{Logo.Id}/original.jpg");
        image["srcset"]!.GetValue<string>().Should().BeEmpty();
        image["width"]!.GetValue<int>().Should().Be(200);
    }

    [Fact]
    public void Image_WithoutItsOwnAlt_UsesTheFilesAltInTheLanguageElseInTheDefaultLanguage()
    {
        AltOf(Photo).Should().Be("Photo");
        AltOf(DutchAltPhoto).Should().Be("Alleen Nederlands");
        AltOf(Logo).Should().BeEmpty();
    }

    [Fact]
    public void Image_ThatIsMissingOrAVideo_IsNull()
    {
        Hero($$"""{ "image": { "nl": { "mediaId": "{{Guid.CreateVersion7()}}" } } }""")["image"].Should().BeNull();
        Hero($$"""{ "image": { "nl": { "mediaId": "{{Clip.Id}}" } } }""")["image"].Should().BeNull();
        Hero("""{ "image": { "nl": "photo.jpg" } }""")["image"].Should().BeNull();
    }

    [Fact]
    public void Video_HasItsUrlAndContentType()
    {
        Hero($$"""{ "video": { "mediaId": "{{Clip.Id}}" } }""")["video"]!.ToJsonString()
            .Should().Be($$"""{"mediaId":"{{Clip.Id}}","url":"{{Base}}/videos/{{Clip.Id}}/clip.mp4","contentType":"video/mp4"}""");
    }

    [Fact]
    public void Video_ThatIsMissingOrAnImage_IsNull()
    {
        Hero($$"""{ "video": { "mediaId": "{{Photo.Id}}" } }""")["video"].Should().BeNull();
        Hero($$"""{ "video": { "mediaId": "{{Guid.CreateVersion7()}}" } }""")["video"].Should().BeNull();
        Hero("{}")["video"].Should().BeNull();
    }

    [Fact]
    public void Link_ToAUrl_IsExternal()
    {
        Link("""{ "label": "Go", "target": { "kind": "url", "url": "https://example.com/x" } }""")!.ToJsonString()
            .Should().Be("""{"label":"Go","href":"https://example.com/x","external":true}""");
    }

    [Fact]
    public void Link_ToAPage_IsItsPathInTheLanguage()
    {
        Link($$"""{ "label": "About", "target": { "kind": "page", "pageId": "{{About.Id}}" } }""")!.ToJsonString()
            .Should().Be("""{"label":"About","href":"/en/about","external":false}""");
    }

    [Fact]
    public void Link_ToAPageNotInTheLanguage_IsItsPathInTheDefaultLanguage()
    {
        Link($$"""{ "target": { "kind": "page", "pageId": "{{DutchOnly.Id}}" } }""")!.ToJsonString()
            .Should().Be("""{"label":"","href":"/alleen","external":false}""");
    }

    [Theory]
    [InlineData("""{ "label": "Gone", "target": { "kind": "page", "pageId": "01938a00-0000-7000-8000-0000000000ff" } }""")]
    [InlineData("""{ "label": "Nowhere" }""")]
    [InlineData("""{ "label": "Nowhere", "target": { "kind": "url" } }""")]
    public void Link_WithoutAnAddress_IsNull(string link)
    {
        Link(link).Should().BeNull();
    }

    [Fact]
    public void List_ResolvesEveryItemsValues()
    {
        var cards = Hero($$"""
            { "cards": [
                { "id": "card-1", "values": { "title": { "nl": "Een", "en": "One" }, "icon": "star" } },
                { "values": { "title": { "nl": "Twee" } } }
            ] }
            """)["cards"]!;

        cards.ToJsonString().Should().Be(
            """[{"id":"card-1","values":{"title":"One","photo":null,"clip":null,"icon":"star","link":null}},"""
            + """{"id":"","values":{"title":"Twee","photo":null,"clip":null,"icon":null,"link":null}}]""");
    }

    [Theory]
    [InlineData("{}")]
    [InlineData("""{ "cards": { "id": "x" } }""")]
    public void List_ThatIsNotAnArray_IsEmpty(string values)
    {
        Hero(values)["cards"]!.AsArray().Should().BeEmpty();
    }

    [Fact]
    public void ResolveImage_OfNoReference_IsNull()
    {
        new ValueResolver(Snapshot, "en", Urls).ResolveImage(null).Should().BeNull();
    }

    private static JsonObject Hero(string values) => Resolve(values, TestContentModel.FieldsOf("hero"));

    private static string AltOf(MediaAsset asset) =>
        Hero($$"""{ "image": { "nl": { "mediaId": "{{asset.Id}}", "alt": " " } } }""")["image"]!["alt"]!.GetValue<string>();

    private static JsonNode? Link(string link) => Hero($$"""{ "cta": { "en": {{link}} } }""")["cta"];

    private static JsonObject Resolve(string values, IReadOnlyList<FieldDefinition> fields) =>
        new ValueResolver(Snapshot, "en", Urls).ResolveValues(DomainFixtures.Json(values), fields);
}
