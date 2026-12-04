using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Languages;
using Brickhouse.Domain.Pages;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Brickhouse.Database.EntityConfigurations;

public class PageRouteConfiguration : IEntityTypeConfiguration<PageRoute>
{
    public void Configure(EntityTypeBuilder<PageRoute> builder)
    {
        builder.ToTable("page_routes");

        builder.HasKey(route => route.Id);
        builder.Property(route => route.Id).ValueGeneratedNever();

        builder.Property(route => route.Language).HasMaxLength(Language.CodeMaxLength);
        builder.Property(route => route.Slug).HasMaxLength(Slugs.MaxLength);
        builder.Ignore(route => route.Key);

        // Deleting a language takes its routes with it.
        builder.HasOne<Language>()
            .WithMany()
            .HasForeignKey(route => route.Language)
            .HasPrincipalKey(language => language.Code)
            .OnDelete(DeleteBehavior.Cascade);

        // The path lookup: one language, one slug, one page.
        builder.HasIndex(route => new { route.Language, route.Slug }).IsUnique();
    }
}
