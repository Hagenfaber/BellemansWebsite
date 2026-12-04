using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using Brickhouse.Domain.Site;
using Brickhouse.Domain.Translation;

namespace Brickhouse.Admin.Api.Controllers.Tools.Models;

public class FeaturesResponse
{
    [Description("Whether machine translation (DeepL) is configured.")]
    public required bool MachineTranslation { get; init; }
}

public class PreviewTokenResponse
{
    [Description("Send as X-Preview-Token to the Public API's preview endpoints.")]
    public required string Token { get; init; }

    public required DateTime ExpiresAt { get; init; }

    public static PreviewTokenResponse Map(PreviewToken token) => new() { Token = token.Token, ExpiresAt = token.ExpiresAt };
}

public class TranslationRequest
{
    [Required]
    public required string SourceLanguage { get; init; }

    [Required]
    public required string TargetLanguage { get; init; }

    public TextFormat Format { get; init; } = TextFormat.Text;

    [Description("At most 50 texts.")]
    [Required]
    public required IReadOnlyList<string> Texts { get; init; }
}

public class TranslationResponse
{
    [Description("The translations, in the order of the texts.")]
    public required IReadOnlyList<string> Texts { get; init; }
}
