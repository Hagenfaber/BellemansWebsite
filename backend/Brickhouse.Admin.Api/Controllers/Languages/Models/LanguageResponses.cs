using System.ComponentModel;
using Brickhouse.Domain.Languages;

namespace Brickhouse.Admin.Api.Controllers.Languages.Models;

public class AdminLanguageResponse
{
    [Description("The language code, such as nl.")]
    public required string Code { get; init; }

    [Description("The language's native name.")]
    public required string Name { get; init; }

    [Description("Whether this is the default language: no URL prefix, the fallback for every missing translation.")]
    public required bool IsDefault { get; init; }

    [Description("Whether the site is published in this language.")]
    public required bool IsPublished { get; init; }

    [Description("The number of pages whose draft has this language (an address and texts in it).")]
    public required int TranslatedCount { get; init; }

    [Description("The number of pages.")]
    public required int TotalCount { get; init; }

    public static AdminLanguageResponse Map(Language language, LanguageStatistics statistics) => new()
    {
        Code = language.Code,
        Name = language.Name,
        IsDefault = language.IsDefault,
        IsPublished = language.IsPublished,
        TranslatedCount = statistics.TranslatedCount(language.Code),
        TotalCount = statistics.TotalCount,
    };
}
