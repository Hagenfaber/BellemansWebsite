using System.ComponentModel;
using Brickhouse.Domain.Languages;

namespace Brickhouse.Public.Api.Controllers.Languages.Models;

public class LanguageResponse
{
    [Description("The language code, such as nl or en. The default language has no URL prefix; the others use it.")]
    public required string Code { get; init; }

    [Description("The language's native name, such as Nederlands.")]
    public required string Name { get; init; }

    [Description("Whether this is the default language, which supplies every missing translation.")]
    public required bool IsDefault { get; init; }

    public static LanguageResponse Map(Language language) => new()
    {
        Code = language.Code,
        Name = language.Name,
        IsDefault = language.IsDefault,
    };
}
