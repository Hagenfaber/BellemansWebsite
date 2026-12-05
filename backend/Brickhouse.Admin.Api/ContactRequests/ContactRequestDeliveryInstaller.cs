using Brickhouse.Domain.Contact;

namespace Brickhouse.Admin.Api.ContactRequests;

public static class ContactRequestDeliveryInstaller
{
    /// <summary>
    /// Adds the delivery of stored contact requests: <see cref="ContactDeliveryService"/>, the
    /// <see cref="ContactRequestDispatcher"/> and the daily <see cref="ContactRequestRetentionJob"/>, plus the
    /// e-mail templates' <see cref="ContactEmailComposer"/> and <see cref="ContactEmailTemplateService"/>.
    /// Needs the sender from <c>AddContactNotifications</c> and the repositories from
    /// <c>AddContactRequestPersistence</c> and <c>AddBrickhouseDatabase</c>.
    /// </summary>
    public static IServiceCollection AddContactRequestDelivery(this IServiceCollection services)
    {
        services.AddScoped<ContactEmailComposer>();
        services.AddScoped<ContactEmailTemplateService>();
        services.AddScoped<ContactDeliveryService>();
        services.AddHostedService<ContactRequestDispatcher>();
        services.AddHostedService<ContactRequestRetentionJob>();
        return services;
    }
}
