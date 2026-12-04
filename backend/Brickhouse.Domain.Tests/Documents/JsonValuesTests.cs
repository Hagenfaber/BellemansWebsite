using System.Text.Json;
using AwesomeAssertions;
using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Tests.Fixtures;

namespace Brickhouse.Domain.Tests.Documents;

public class JsonValuesTests
{
    [Theory]
    [InlineData("""{ "name": "value" }""", true, "value")]
    [InlineData("""{ "name": 5 }""", false, "")]
    [InlineData("""{ "other": "value" }""", false, "")]
    [InlineData("\"value\"", false, "")]
    [InlineData("[]", false, "")]
    public void TryGetString_ReadsOnlyAStringProperty(string json, bool found, string expected)
    {
        JsonValues.TryGetString(DomainFixtures.Json(json), "name", out var value).Should().Be(found);
        value.Should().Be(expected);
    }

    [Fact]
    public void TryGetGuid_ReadsAGuid()
    {
        var id = Guid.CreateVersion7();

        JsonValues.TryGetGuid(DomainFixtures.Json($$"""{ "id": "{{id}}" }"""), "id", out var value).Should().BeTrue();
        value.Should().Be(id);
    }

    [Theory]
    [InlineData("""{ "id": "not-a-guid" }""")]
    [InlineData("""{ "id": "00000000-0000-0000-0000-000000000000" }""")]
    [InlineData("""{ "id": 7 }""")]
    [InlineData("{}")]
    public void TryGetGuid_WithoutAUsableGuid_IsFalse(string json)
    {
        JsonValues.TryGetGuid(DomainFixtures.Json(json), "id", out var value).Should().BeFalse();
        value.Should().Be(Guid.Empty);
    }

    [Fact]
    public void PropertyOrUndefined_OfSomethingThatIsNotAnObject_IsUndefined()
    {
        JsonValues.PropertyOrUndefined(DomainFixtures.Json("[1]"), "name").ValueKind.Should().Be(JsonValueKind.Undefined);
        JsonValues.PropertyOrUndefined(default, "name").ValueKind.Should().Be(JsonValueKind.Undefined);
        JsonValues.PropertyOrUndefined(DomainFixtures.Json("""{ "name": 1 }"""), "name").GetInt32().Should().Be(1);
    }

    [Theory]
    [InlineData("null", false)]
    [InlineData("\"\"", false)]
    [InlineData("\"   \"", false)]
    [InlineData("[]", false)]
    [InlineData("\"text\"", true)]
    [InlineData("[1]", true)]
    [InlineData("{}", true)]
    [InlineData("0", true)]
    [InlineData("false", true)]
    public void HasContent_IsWhatAnEditorWouldCallAValue(string json, bool hasContent)
    {
        JsonValues.HasContent(DomainFixtures.Json(json)).Should().Be(hasContent);
    }

    [Fact]
    public void HasContent_OfAnAbsentValue_IsFalse()
    {
        JsonValues.HasContent(default).Should().BeFalse();
    }
}
