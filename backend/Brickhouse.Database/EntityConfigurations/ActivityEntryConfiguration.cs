using Brickhouse.Domain.Activity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Brickhouse.Database.EntityConfigurations;

public class ActivityEntryConfiguration : IEntityTypeConfiguration<ActivityEntry>
{
    private const int CodeMaxLength = 100;
    private const int LabelMaxLength = 500;

    public void Configure(EntityTypeBuilder<ActivityEntry> builder)
    {
        builder.ToTable("activity_entries");

        builder.HasKey(entry => entry.Id);
        builder.Property(entry => entry.Id).ValueGeneratedNever();
        builder.Property(entry => entry.User).HasMaxLength(JsonColumns.UserMaxLength);
        builder.Property(entry => entry.Action).HasMaxLength(CodeMaxLength);
        builder.Property(entry => entry.TargetType).HasMaxLength(CodeMaxLength);
        builder.Property(entry => entry.TargetLabel).HasMaxLength(LabelMaxLength);

        builder.HasIndex(entry => entry.At);
    }
}
