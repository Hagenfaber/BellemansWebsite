using Brickhouse.Database.Repositories;
using Brickhouse.Domain.Contact;
using Microsoft.Extensions.DependencyInjection;

namespace Brickhouse.Database;

public static class ContactRequestsDatabaseInstaller
{
    /// <summary>
    /// Adds the contact request repository. The DbContext factory it uses comes from
    /// <c>AddBrickhouseDatabase</c>; the tables are in the CMS database's migrations.
    /// </summary>
    public static IServiceCollection AddContactRequestPersistence(this IServiceCollection services)
    {
        services.AddScoped<IContactRequestRepository, ContactRequestRepository>();
        return services;
    }
}
