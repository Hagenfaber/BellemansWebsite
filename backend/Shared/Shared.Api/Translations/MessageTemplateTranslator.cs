using System.Globalization;
using JV.ResultUtilities.ValidationMessage;

namespace Shared.Api.Translations;

/// <summary>
/// Formats a message from a composite-format template keyed by its translation key, such as
/// <c>"The name may be at most {0} characters."</c>. A key without a template reads as the key itself.
/// </summary>
public sealed class MessageTemplateTranslator(IReadOnlyDictionary<string, string> templates) : ITranslator
{
    public string Translate(ValidationMessage message)
    {
        if (!templates.TryGetValue(message.TranslationKey, out var template))
        {
            return message.TranslationKey;
        }

        object[] parameters = [.. message.Parameters];
        return string.Format(CultureInfo.InvariantCulture, template, parameters);
    }
}
