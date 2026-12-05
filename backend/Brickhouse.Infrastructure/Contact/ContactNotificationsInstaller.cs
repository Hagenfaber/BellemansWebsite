using Brickhouse.Domain.Contact;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Options;

namespace Brickhouse.Infrastructure.Contact;

public static class ContactNotificationsInstaller
{
    /// <summary>
    /// Adds the <see cref="IContactEmailSender"/> that <c>ContactRequests:Sender</c> selects (Log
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
        services.AddHttpClient(GraphContactEmailSender.HttpClientName);
        services.TryAddSingleton(_ => new GraphCredentialFactory());
        services.TryAddSingleton<LogContactEmailSender>();
        services.TryAddSingleton<GraphContactEmailSender>();
        services.TryAddSingleton(SelectSender);
        services.TryAddSingleton<ContactNotificationsStartupCheck>();
        return services;
    }

    private static IContactEmailSender SelectSender(IServiceProvider provider) =>
        provider.GetRequiredService<IOptions<ContactRequestsOptions>>().Value.Sender switch
        {
            ContactSenderKind.Graph => provider.GetRequiredService<GraphContactEmailSender>(),
            ContactSenderKind.Log => provider.GetRequiredService<LogContactEmailSender>(),
            var sender => throw new InvalidOperationException($"{ContactRequestsOptions.SectionName}:Sender '{sender}' is not supported."),
        };
}
