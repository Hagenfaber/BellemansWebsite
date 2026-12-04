using JV.ResultUtilities.ValidationMessage;

namespace Shared.Api.Translations;

/// <summary>
/// Turns a <see cref="ValidationMessage"/> into the text a caller reads. The key stays in the
/// response too, so a client can localise it itself.
/// </summary>
public interface ITranslator
{
    string Translate(ValidationMessage message);
}
