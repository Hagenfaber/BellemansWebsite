using Brickhouse.Domain.Contact;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Options;

namespace Brickhouse.Infrastructure.Contact;

public static class ContactNotificationsInstaller
{
    /// <summary>
    /// Adds the <see cref="IContactNotificationSender"/> that <c>ContactRequests:Sender</c> selects (Log
    /// unless configured), the <c>ContactRequests</c> options with their startup validation, and the
    /// <see cref="ContactNotificationsStartupCheck"/>. The sender is chosen when first resolved, so a test
    /// host's configuration is the one that counts.
    /// </summary>
    public static IServiceCollection AddContactNotifications(this IServiceCollection services)
    {
        services.AddOptions<ContactRequestsOptions>()
            .BindConfiguration(ContactRequestsOptions.SectionName)
            .ValidateOnStart();
        services.TryAddEnumerable(
            ServiceDescriptor.Singleton<IValidateOptions<ContactRequestsOptions>, ContactRequestsOptionsValidator>());

        services.TryAddSingleton(TimeProvider.System);
        services.AddHttpClient(GraphContactNotificationSender.HttpClientName);
        services.TryAddSingleton(_ => new GraphCredentialFactory());
        services.TryAddSingleton<LogContactNotificationSender>();
        services.TryAddSingleton<GraphContactNotificationSender>();
        services.TryAddSingleton(SelectSender);
        services.TryAddSingleton<ContactNotificationsStartupCheck>();
        return services;
    }

    private static IContactNotificationSender SelectSender(IServiceProvider provider) =>
        provider.GetRequiredService<IOptions<ContactRequestsOptions>>().Value.Sender switch
        {
            ContactSenderKind.Graph => provider.GetRequiredService<GraphContactNotificationSender>(),
            ContactSenderKind.Log => provider.GetRequiredService<LogContactNotificationSender>(),
            var sender => throw new InvalidOperationException($"{ContactRequestsOptions.SectionName}:Sender '{sender}' is not supported."),
        };
}
