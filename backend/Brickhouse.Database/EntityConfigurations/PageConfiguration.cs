using Brickhouse.Domain.Pages;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Brickhouse.Database.EntityConfigurations;

public class PageConfiguration : IEntityTypeConfiguration<Page>
{
    public void Configure(EntityTypeBuilder<Page> builder)
    {
        builder.ToTable("pages");

        builder.HasKey(page => page.Id);
        builder.Property(page => page.Id).ValueGeneratedNever();

        builder.Property(page => page.Draft).HasDocumentConversion();
        builder.Property(page => page.Published).HasDocumentConversion();

        // Two editors saving the same revision at once: the second save fails instead of overwriting.
        builder.Property(page => page.Revision).IsConcurrencyToken();
        builder.Property(page => page.DraftUpdatedBy).HasMaxLength(JsonColumns.UserMaxLength);
        builder.Property(page => page.PublishedBy).HasMaxLength(JsonColumns.UserMaxLength);
        builder.Property(page => page.CreatedBy).HasMaxLength(JsonColumns.UserMaxLength);

        builder.HasMany(page => page.Routes)
            .WithOne()
            .HasForeignKey(route => route.PageId)
            .OnDelete(DeleteBehavior.Cascade);
        builder.Navigation(page => page.Routes).UsePropertyAccessMode(PropertyAccessMode.Field);

        builder.Ignore(page => page.Identity);
        builder.Ignore(page => page.Status);

        builder.HasIndex(page => page.SortOrder);
        builder.HasIndex(page => page.ScheduledPublishAt);
    }
}
