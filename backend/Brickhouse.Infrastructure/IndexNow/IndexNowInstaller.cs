using Brickhouse.Domain.Search;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Options;

namespace Brickhouse.Infrastructure.IndexNow;

public static class IndexNowInstaller
{
    /// <summary>How long one submission may take.</summary>
    public static readonly TimeSpan Timeout = TimeSpan.FromSeconds(30);

    /// <summary>
    /// Adds the <c>IndexNow</c> options with their startup validation (only when enabled), the
    /// <see cref="IndexNowQueue"/>, the <see cref="IndexNowClient"/>, and the <see cref="ISearchEngineNotifier"/>
    /// <c>IndexNow:Enabled</c> selects: the queue, else <see cref="NoSearchEngineNotifier"/>. It replaces the
    /// notifier <c>AddBrickhouseEditing</c> registers, whichever runs first. A host that adds the queue must
    /// also run a job that empties it.
    /// </summary>
    public static IServiceCollection AddIndexNow(this IServiceCollection services)
    {
        services.AddOptions<IndexNowOptions>()
            .BindConfiguration(IndexNowOptions.SectionName)
            .ValidateOnStart();
        services.TryAddEnumerable(ServiceDescriptor.Singleton<IValidateOptions<IndexNowOptions>, IndexNowOptionsValidator>());

        services.AddHttpClient(IndexNowClient.HttpClientName, client => client.Timeout = Timeout);
        services.TryAddSingleton<IndexNowQueue>();
        services.TryAddSingleton<IndexNowClient>();
        services.Replace(ServiceDescriptor.Singleton(SelectNotifier));
        return services;
    }

    private static ISearchEngineNotifier SelectNotifier(IServiceProvider provider) =>
        provider.GetRequiredService<IOptions<IndexNowOptions>>().Value.Enabled
            ? provider.GetRequiredService<IndexNowQueue>()
            : new NoSearchEngineNotifier();
}
