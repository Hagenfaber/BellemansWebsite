using Microsoft.AspNetCore.OutputCaching;

namespace Brickhouse.Public.Api.Caching;

/// <summary>
/// Public responses are output-cached, so an admin edit reaches the site within the cache duration
/// (30 seconds unless <c>OutputCache:DurationSeconds</c> says otherwise).
/// </summary>
public static class PublicCachePolicy
{
    public const string Name = "public-content";
    public const string DurationSetting = "OutputCache:DurationSeconds";
    public const int DefaultDurationSeconds = 30;

    public static IServiceCollection AddPublicOutputCache(this IServiceCollection services)
    {
        services.AddOutputCache();
        services.AddOptions<OutputCacheOptions>()
            .Configure<IConfiguration>((options, configuration) =>
            {
                var duration = TimeSpan.FromSeconds(configuration.GetValue(DurationSetting, DefaultDurationSeconds));
                options.AddPolicy(Name, policy => policy.Expire(duration).SetVaryByQuery("*"));
            });
        return services;
    }
}
