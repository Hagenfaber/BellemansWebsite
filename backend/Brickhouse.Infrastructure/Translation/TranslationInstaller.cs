using Brickhouse.Domain.Translation;
using Microsoft.Extensions.DependencyInjection;

namespace Brickhouse.Infrastructure.Translation;

public static class TranslationInstaller
{
    /// <summary>
    /// Adds the DeepL <see cref="IMachineTranslator"/> as a typed HTTP client. It is always registered;
    /// <see cref="IMachineTranslator.IsConfigured"/> tells whether <c>Translation:DeepL:ApiKey</c> is set.
    /// </summary>
    public static IServiceCollection AddMachineTranslation(this IServiceCollection services)
    {
        services.AddOptions<DeepLOptions>().BindConfiguration(DeepLOptions.SectionName);
        services.AddHttpClient<IMachineTranslator, DeepLTranslator>();
        return services;
    }
}
