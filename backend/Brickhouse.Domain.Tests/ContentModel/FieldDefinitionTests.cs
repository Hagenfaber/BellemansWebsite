using System.Diagnostics;
using AwesomeAssertions;
using Brickhouse.Domain.ContentModel;
using Brickhouse.Domain.Tests.Fixtures;

namespace Brickhouse.Domain.Tests.ContentModel;

public class FieldDefinitionTests
{
    [Theory]
    [InlineData(FieldKind.Text, true)]
    [InlineData(FieldKind.LongText, true)]
    [InlineData(FieldKind.Markdown, true)]
    [InlineData(FieldKind.Image, true)]
    [InlineData(FieldKind.Link, true)]
    [InlineData(FieldKind.Video, false)]
    [InlineData(FieldKind.Icon, false)]
    [InlineData(FieldKind.Select, false)]
    [InlineData(FieldKind.Boolean, false)]
    [InlineData(FieldKind.Color, false)]
    [InlineData(FieldKind.Number, false)]
    [InlineData(FieldKind.List, false)]
    public void IsTranslatable_ByDefault_FollowsTheKind(FieldKind kind, bool translatable)
    {
        Field(kind).IsTranslatable.Should().Be(translatable);
    }

    [Theory]
    [InlineData(FieldKind.Text, false, false)]
    [InlineData(FieldKind.Video, true, true)]
    [InlineData(FieldKind.List, true, false)]
    public void IsTranslatable_WhenTheFieldSaysSo_FollowsTheField(FieldKind kind, bool declared, bool translatable)
    {
        var field = new FieldDefinition { Name = "value", Kind = kind, Label = "Value", Translatable = declared };

        field.IsTranslatable.Should().Be(translatable);
    }

    [Theory]
    [InlineData(FieldKind.Text, null, 500)]
    [InlineData(FieldKind.Text, 20, 20)]
    [InlineData(FieldKind.Text, 900, 500)]
    [InlineData(FieldKind.LongText, null, 20_000)]
    [InlineData(FieldKind.Markdown, 4000, 4000)]
    public void EffectiveMaxLength_OfAStringKind_IsTheFieldsLimitCappedByTheKind(FieldKind kind, int? maxLength, int expected)
    {
        var field = new FieldDefinition { Name = "value", Kind = kind, Label = "Value", MaxLength = maxLength };

        field.EffectiveMaxLength.Should().Be(expected);
    }

    [Theory]
    [InlineData(FieldKind.Image)]
    [InlineData(FieldKind.Video)]
    [InlineData(FieldKind.Link)]
    [InlineData(FieldKind.Icon)]
    [InlineData(FieldKind.Select)]
    [InlineData(FieldKind.Boolean)]
    [InlineData(FieldKind.List)]
    [InlineData(FieldKind.Color)]
    [InlineData(FieldKind.Number)]
    public void EffectiveMaxLength_OfAnyOtherKind_IsNull(FieldKind kind)
    {
        Field(kind).EffectiveMaxLength.Should().BeNull();
    }

    [Fact]
    public void LengthLimit_OfAnUndefinedKind_Throws()
    {
        var limit = () => ((FieldKind)99).LengthLimit();

        limit.Should().Throw<UnreachableException>();
    }

    [Theory]
    [InlineData(null, false)]
    [InlineData("null", false)]
    [InlineData("\"wide\"", true)]
    [InlineData("0", true)]
    [InlineData("false", true)]
    public void HasDefault_IsTrueForAnyValueButNull(string? json, bool hasDefault)
    {
        var field = new FieldDefinition
        {
            Name = "value",
            Kind = FieldKind.Select,
            Label = "Value",
            Default = json is null ? null : DomainFixtures.Json(json),
        };

        field.HasDefault.Should().Be(hasDefault);
    }

    [Theory]
    [InlineData("wide", true)]
    [InlineData("narrow", true)]
    [InlineData("Wide", false)]
    [InlineData("medium", false)]
    public void AllowsOption_MatchesAnOptionValueExactly(string value, bool allowed)
    {
        TestContentModel.Field("hero", "layout").AllowsOption(value).Should().Be(allowed);
    }

    [Theory]
    [InlineData(FieldKind.Icon, true)]
    [InlineData(FieldKind.Select, true)]
    [InlineData(FieldKind.Text, false)]
    [InlineData(FieldKind.List, false)]
    public void HasOptions_OnlyForIconAndSelect(FieldKind kind, bool hasOptions)
    {
        kind.HasOptions().Should().Be(hasOptions);
    }

    private static FieldDefinition Field(FieldKind kind) => new() { Name = "value", Kind = kind, Label = "Value" };
}
