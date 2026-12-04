using Microsoft.EntityFrameworkCore;
using Shared.Domain;

namespace Shared.Database;

public static class EntityKeyConventions
{
    /// <summary>
    /// Marks the <see cref="Entity.Id"/> of every entity as application-generated. Left at EF Core's
    /// default (generated on add), an entity added through a navigation collection that already has
    /// its version-7 id is tracked as Unchanged and never inserted.
    /// </summary>
    public static void UseApplicationGeneratedKeys(this ModelBuilder modelBuilder)
    {
        var entityTypes = modelBuilder.Model.GetEntityTypes()
            .Where(entityType => typeof(Entity).IsAssignableFrom(entityType.ClrType));

        foreach (var entityType in entityTypes)
        {
            modelBuilder.Entity(entityType.ClrType)
                .Property(nameof(Entity.Id))
                .ValueGeneratedNever();
        }
    }
}
