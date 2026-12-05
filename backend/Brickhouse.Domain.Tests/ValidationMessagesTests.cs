using System.Globalization;
using System.Reflection;
using AwesomeAssertions;
using JV.ResultUtilities.ValidationMessage;

namespace Brickhouse.Domain.Tests;

/// <summary>Every validation key has an English text, and every text formats with the key's parameters.</summary>
public class ValidationMessagesTests
{
    public static TheoryData<string, int> AllKeys()
    {
        var data = new TheoryData<string, int>();
        // A key routed to two fields (contactEmail.placeholder.unknown) is defined twice with one text.
        foreach (var key in typeof(ValidationKeys).GetNestedTypes().SelectMany(KeysOf).DistinctBy(key => key.TranslationKey))
        {
            data.Add(key.TranslationKey, key.Parameters.Count);
        }

        return data;
    }

    [Theory]
    [MemberData(nameof(AllKeys))]
    public void Every_key_has_an_English_template_that_formats(string translationKey, int parameterCount)
    {
        ValidationMessages.English.Should().ContainKey(translationKey);

        object[] parameters = [.. Enumerable.Range(0, parameterCount).Select(index => (object)$"p{index}")];
        var format = () => string.Format(CultureInfo.InvariantCulture, ValidationMessages.English[translationKey], parameters);

        format.Should().NotThrow();
    }

    [Fact]
    public void No_template_without_a_key()
    {
        var keys = typeof(ValidationKeys).GetNestedTypes().SelectMany(KeysOf).Select(key => key.TranslationKey).Distinct();

        ValidationMessages.English.Keys.Should().BeEquivalentTo(keys);
    }

    private static IEnumerable<ValidationKeyDefinition> KeysOf(Type type) =>
        type.GetFields(BindingFlags.Public | BindingFlags.Static)
            .Where(field => field.FieldType == typeof(ValidationKeyDefinition))
            .Select(field => (ValidationKeyDefinition)field.GetValue(null)!);
}
