using System.ComponentModel;
using System.ComponentModel.DataAnnotations;

namespace Brickhouse.Admin.Api.Controllers.Languages.Models;

public class CreateLanguageRequest
{
    [Description("A lowercase ISO 639 code with an optional uppercase region, such as fr or nl-BE. It cannot change later.")]
    [Required]
    public required string Code { get; init; }

    [Description("The language's native name, such as Français. At most 100 characters.")]
    [Required]
    public required string Name { get; init; }
}

public class UpdateLanguageRequest
{
    [Description("The language's native name. At most 100 characters.")]
    [Required]
    public required string Name { get; init; }

    [Description("Whether the site is published in this language. The default language is always published.")]
    public required bool IsPublished { get; init; }
}
