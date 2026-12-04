using Brickhouse.Domain.Globals;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Brickhouse.Database.EntityConfigurations;

public class SiteGlobalsConfiguration : IEntityTypeConfiguration<SiteGlobals>
{
    public void Configure(EntityTypeBuilder<SiteGlobals> builder)
    {
        builder.ToTable("globals");

        builder.HasKey(globals => globals.Id);
        builder.Property(globals => globals.Id).ValueGeneratedNever();
        builder.Property(globals => globals.Draft).HasDocumentConversion();
        builder.Property(globals => globals.Published).HasDocumentConversion();
        builder.Property(globals => globals.Revision).IsConcurrencyToken();
        builder.Property(globals => globals.DraftUpdatedBy).HasMaxLength(JsonColumns.UserMaxLength);
        builder.Property(globals => globals.PublishedBy).HasMaxLength(JsonColumns.UserMaxLength);
        builder.Ignore(globals => globals.Status);
    }
}
