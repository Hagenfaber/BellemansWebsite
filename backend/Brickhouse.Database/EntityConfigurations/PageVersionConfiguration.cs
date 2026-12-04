using Brickhouse.Domain.Pages;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Brickhouse.Database.EntityConfigurations;

public class PageVersionConfiguration : IEntityTypeConfiguration<PageVersion>
{
    public void Configure(EntityTypeBuilder<PageVersion> builder)
    {
        builder.ToTable("page_versions");

        builder.HasKey(version => version.Id);
        builder.Property(version => version.Id).ValueGeneratedNever();
        builder.Property(version => version.Document).HasDocumentConversion();
        builder.Property(version => version.PublishedBy).HasMaxLength(JsonColumns.UserMaxLength);

        builder.HasOne<Page>()
            .WithMany()
            .HasForeignKey(version => version.PageId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasIndex(version => new { version.PageId, version.Number }).IsUnique();
    }
}
