using System.Text.Json;
using AwesomeAssertions;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Tests.Fixtures;

namespace Brickhouse.Domain.Tests.Documents;

public class DocumentIdsTests
{
    private static readonly Guid FirstCard = Guid.CreateVersion7();
    private static readonly Guid SecondCard = Guid.CreateVersion7();
    private static readonly Guid LinkedPage = Guid.CreateVersion7();
    private static readonly Guid ImageId = Guid.CreateVersion7();

    private static readonly PageDocument Original = DomainFixtures.Document(("nl", "over")).WithSections(
        DomainFixtures.Section("hero", $$"""
            {
              "title": { "nl": "Welkom" },
              "image": { "nl": { "mediaId": "{{ImageId}}" } },
              "cta": { "nl": { "label": "Go", "target": { "kind": "page", "pageId": "{{LinkedPage}}" } } },
              "cards": [
                { "id": "{{FirstCard}}", "values": { "title": { "nl": "Een" } } },
                { "id": "{{SecondCard}}", "values": { "title": { "nl": "Twee" } } }
              ],
              "tags": [ { "id": "keep-me" } ]
            }
            """),
        DomainFixtures.Section("text", DomainFixtures.TextValues));

    [Fact]
    public void Regenerate_GivesEverySectionANewId()
    {
        var copy = DocumentIds.Regenerate(Original);

        copy.Sections.Select(section => section.Id).Should().OnlyHaveUniqueItems()
            .And.NotIntersectWith(Original.Sections.Select(section => section.Id));
        copy.Sections.Select(section => section.Type).Should().Equal("hero", "text");
    }

    [Fact]
    public void Regenerate_GivesEveryListItemANewIdAndKeepsItsValues()
    {
        var copy = DocumentIds.Regenerate(Original);

        var originalCards = Original.Sections[0].Values.GetProperty("cards").EnumerateArray().ToList();
        var copiedCards = copy.Sections[0].Values.GetProperty("cards").EnumerateArray().ToList();
        var copiedIds = copiedCards.Select(card => Guid.Parse(card.GetProperty("id").GetString()!)).ToList();
        copiedIds.Should().OnlyHaveUniqueItems().And.NotContain([FirstCard, SecondCard]);
        copiedCards.Select(card => card.GetProperty("values")).Should().Equal(
            originalCards.Select(card => card.GetProperty("values")), (left, right) => JsonElement.DeepEquals(left, right));
    }

    [Fact]
    public void Regenerate_LeavesEveryOtherValueAsItIs()
    {
        var copy = DocumentIds.Regenerate(Original);

        var values = copy.Sections[0].Values;
        values.GetProperty("cta").GetProperty("nl").GetProperty("target").GetProperty("pageId").GetGuid().Should().Be(LinkedPage);
        values.GetProperty("image").GetProperty("nl").GetProperty("mediaId").GetGuid().Should().Be(ImageId);
        values.GetProperty("tags")[0].GetProperty("id").GetString().Should().Be("keep-me");
        JsonElement.DeepEquals(copy.Sections[1].Values, Original.Sections[1].Values).Should().BeTrue();
        copy.Localized.Should().BeEquivalentTo(Original.Localized);
    }

    [Fact]
    public void Regenerate_LeavesTheOriginalUntouched()
    {
        var before = DocumentJson.Serialize(Original);

        DocumentIds.Regenerate(Original);

        DocumentJson.Serialize(Original).Should().Be(before);
    }
}
