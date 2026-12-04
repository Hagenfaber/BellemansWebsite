using Brickhouse.Domain.Contact;

namespace Brickhouse.Admin.Api.ContactRequests;

public static class ContactRequestDeliveryInstaller
{
    /// <summary>
    /// Adds the delivery of stored contact requests: <see cref="ContactDeliveryService"/>, the
    /// <see cref="ContactRequestDispatcher"/> and the daily <see cref="ContactRequestRetentionJob"/>.
    /// Needs the sender from <c>AddContactNotifications</c> and the repository from
    /// <c>AddContactRequestPersistence</c>.
    /// </summary>
    public static IServiceCollection AddContactRequestDelivery(this IServiceCollection services)
    {
        services.AddScoped<ContactDeliveryService>();
        services.AddHostedService<ContactRequestDispatcher>();
        services.AddHostedService<ContactRequestRetentionJob>();
        return services;
    }
}
