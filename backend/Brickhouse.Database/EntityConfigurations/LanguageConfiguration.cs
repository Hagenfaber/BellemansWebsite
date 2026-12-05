using Brickhouse.Domain.Languages;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Brickhouse.Database.EntityConfigurations;

public class LanguageConfiguration : IEntityTypeConfiguration<Language>
{
    public void Configure(EntityTypeBuilder<Language> builder)
    {
        builder.ToTable("languages");

        builder.HasKey(l => l.Id);
        builder.Property(l => l.Id).ValueGeneratedNever();

        builder.Property(l => l.Code).HasMaxLength(Language.CodeMaxLength);
        builder.Property(l => l.Name).HasMaxLength(Language.NameMaxLength);
        builder.Property(l => l.IsDefault);
        builder.Property(l => l.IsPublished);
        builder.Property(l => l.CreatedAt);
        builder.Property(l => l.UpdatedAt);

        builder.HasIndex(l => l.Code).IsUnique();

        // The key the routes and the automatic replies point at, named here so the name does not depend
        // on which configuration EF Core applies first.
        builder.HasAlternateKey(l => l.Code).HasName("ak_languages_code");
    }
}
