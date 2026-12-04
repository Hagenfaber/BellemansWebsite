using Brickhouse.Domain.Media;
using Microsoft.Extensions.DependencyInjection;

namespace Brickhouse.Infrastructure.Images;

public static class ImagesInstaller
{
    /// <summary>Adds the libvips <see cref="IImageProcessor"/>. It holds no state, so one instance serves all.</summary>
    public static IServiceCollection AddImageProcessing(this IServiceCollection services)
    {
        services.AddSingleton<IImageProcessor, NetVipsImageProcessor>();
        return services;
    }
}
