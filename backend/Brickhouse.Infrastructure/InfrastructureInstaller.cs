using Brickhouse.Infrastructure.Images;
using Brickhouse.Infrastructure.Storage;
using Brickhouse.Infrastructure.Translation;
using Microsoft.Extensions.DependencyInjection;

namespace Brickhouse.Infrastructure;

public static class InfrastructureInstaller
{
    /// <summary>
    /// Adds the adapters behind the domain's ports: media storage, image processing and machine
    /// translation. Each reads its configuration only when first resolved.
    /// </summary>
    public static IServiceCollection AddBrickhouseInfrastructure(this IServiceCollection services) =>
        services.AddMediaStorage()
            .AddImageProcessing()
            .AddMachineTranslation();
}
