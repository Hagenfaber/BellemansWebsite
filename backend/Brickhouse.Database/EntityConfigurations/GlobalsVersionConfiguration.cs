using Brickhouse.Domain.Globals;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Brickhouse.Database.EntityConfigurations;

public class GlobalsVersionConfiguration : IEntityTypeConfiguration<GlobalsVersion>
{
    public void Configure(EntityTypeBuilder<GlobalsVersion> builder)
    {
        builder.ToTable("globals_versions");

        builder.HasKey(version => version.Id);
        builder.Property(version => version.Id).ValueGeneratedNever();
        builder.Property(version => version.Document).HasDocumentConversion();
        builder.Property(version => version.PublishedBy).HasMaxLength(JsonColumns.UserMaxLength);
        builder.HasIndex(version => version.Number).IsUnique();
    }
}
