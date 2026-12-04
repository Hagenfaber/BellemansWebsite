using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace Brickhouse.Domain.Contact;

public static class ContactInstaller
{
    /// <summary>
    /// Adds <see cref="ContactRequestService"/>, which both APIs use. The repository comes from
    /// <c>AddContactRequestPersistence</c>. <see cref="ContactDeliveryService"/> needs a sender, so only the
    /// host that delivers (the Admin API, through <c>AddContactRequestDelivery</c>) registers it.
    /// </summary>
    public static IServiceCollection AddContactRequestsDomain(this IServiceCollection services)
    {
        services.TryAddSingleton(TimeProvider.System);
        services.AddScoped<ContactRequestService>();
        return services;
    }
}
