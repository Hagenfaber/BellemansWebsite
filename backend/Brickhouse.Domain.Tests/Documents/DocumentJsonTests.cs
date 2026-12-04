using System.Text;
using System.Text.Json;
using AwesomeAssertions;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Tests.Fixtures;

namespace Brickhouse.Domain.Tests.Documents;

public class DocumentJsonTests
{
    [Fact]
    public void Serialize_WritesCamelCaseAndEnumsByName()
    {
        var json = DocumentJson.Serialize(new { ShowInNavigation = true, Severity = IssueSeverity.Warning });

        json.Should().Be("""{"showInNavigation":true,"severity":"warning"}""");
    }

    [Fact]
    public void Deserialize_ReadsAPageDocumentWithCommentsAndTrailingCommas()
    {
        const string json = """
            {
              // the home page
              "showInNavigation": true,
              "localized": { "nl": { "slug": "", "published": true, }, },
              "sections": [ { "id": "01938a00-0000-7000-8000-000000000001", "type": "text", "values": { "note": "n" } } ],
            }
            """;

        var document = DocumentJson.Deserialize<PageDocument>(json);

        document.ShowInNavigation.Should().BeTrue();
        document.IsPublishedIn("nl").Should().BeTrue();
        document.Sections.Should().ContainSingle().Which.Values.GetProperty("note").GetString().Should().Be("n");
    }

    [Fact]
    public void Deserialize_FromAStream_ReadsTheSameDocument()
    {
        var original = DomainFixtures.Document(("nl", "over")).WithSections(DomainFixtures.Section("text", DomainFixtures.TextValues));
        using var stream = new MemoryStream(Encoding.UTF8.GetBytes(DocumentJson.Serialize(original)));

        DocumentJson.AreEqual(DocumentJson.Deserialize<PageDocument>(stream), original).Should().BeTrue();
    }

    [Fact]
    public void Deserialize_Null_Throws()
    {
        var fromString = () => DocumentJson.Deserialize<PageDocument>("null");
        var fromStream = () => DocumentJson.Deserialize<PageDocument>(new MemoryStream("null"u8.ToArray()));

        fromString.Should().Throw<JsonException>().WithMessage("*PageDocument*");
        fromStream.Should().Throw<JsonException>();
    }

    [Fact]
    public void Deserialize_NullCollections_BecomeEmpty()
    {
        var document = DocumentJson.Deserialize<PageDocument>("""{ "localized": null, "sections": null }""");
        var localization = DocumentJson.Deserialize<PageLocalization>("""{ "slug": null }""");
        var section = DocumentJson.Deserialize<Section>("""{ "type": "text" }""");
        var globals = DocumentJson.Deserialize<GlobalsDocument>("{}");

        document.Localized.Should().BeEmpty();
        document.Sections.Should().BeEmpty();
        localization.Slug.Should().BeEmpty();
        section.Values.ValueKind.Should().Be(JsonValueKind.Object);
        globals.Values.EnumerateObject().Should().BeEmpty();
    }

    [Fact]
    public void AreEqual_ComparesStructurallyRegardlessOfKeyOrder()
    {
        var id = Guid.CreateVersion7();
        var left = new Section { Id = id, Type = "text", Values = DomainFixtures.Json("""{ "body": { "nl": "a", "en": "b" }, "note": "n" }""") };
        var right = left with { Values = DomainFixtures.Json("""{ "note": "n", "body": { "en": "b", "nl": "a" } }""") };
        var different = left with { Values = DomainFixtures.Json("""{ "note": "m", "body": { "en": "b", "nl": "a" } }""") };

        DocumentJson.AreEqual(left, right).Should().BeTrue();
        DocumentJson.AreEqual(left, different).Should().BeFalse();
    }

    [Fact]
    public void Clone_IsAnEqualCopySharingNothing()
    {
        var original = DomainFixtures.Document(("nl", "over"), ("en", "about"));

        var copy = DocumentJson.Clone(original);

        copy.Should().NotBeSameAs(original);
        copy.Localized.Should().NotBeSameAs(original.Localized);
        DocumentJson.AreEqual(copy, original).Should().BeTrue();
    }

    [Fact]
    public void ObjectOrEmpty_ReplacesOnlyAnAbsentValue()
    {
        DocumentJson.ObjectOrEmpty(default).ValueKind.Should().Be(JsonValueKind.Object);
        DocumentJson.ObjectOrEmpty(DomainFixtures.Json("[]")).ValueKind.Should().Be(JsonValueKind.Array);
    }

    [Fact]
    public void PageDocument_IsPublishedIn_OnlyAPublishedLocalization()
    {
        var document = new PageDocument
        {
            Localized = new Dictionary<string, PageLocalization>
            {
                ["nl"] = DomainFixtures.Localization("over"),
                ["en"] = DomainFixtures.Localization("about", published: false),
            },
        };

        document.IsPublishedIn("nl").Should().BeTrue();
        document.IsPublishedIn("en").Should().BeFalse();
        document.IsPublishedIn("de").Should().BeFalse();
        document.LocalizationFor("en")!.Slug.Should().Be("about");
        document.LocalizationFor("de").Should().BeNull();
    }
}
