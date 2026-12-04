using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Media;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Brickhouse.Database.EntityConfigurations;

public class MediaAssetConfiguration : IEntityTypeConfiguration<MediaAsset>
{
    private const int KindMaxLength = 10;
    private const int ContentTypeMaxLength = 100;
    private const int KeyMaxLength = 400;

    public void Configure(EntityTypeBuilder<MediaAsset> builder)
    {
        builder.ToTable("media");

        builder.HasKey(asset => asset.Id);
        builder.Property(asset => asset.Id).ValueGeneratedNever();

        // By name, never by ordinal.
        builder.Property(asset => asset.Kind).HasConversion<string>().HasMaxLength(KindMaxLength);
        builder.Property(asset => asset.FileName).HasMaxLength(MediaAsset.FileNameMaxLength);
        builder.Property(asset => asset.ContentType).HasMaxLength(ContentTypeMaxLength);
        builder.Property(asset => asset.OriginalKey).HasMaxLength(KeyMaxLength);
        builder.Property(asset => asset.CreatedBy).HasMaxLength(JsonColumns.UserMaxLength);
        builder.Property(asset => asset.Widths);

        builder.Property(asset => asset.Alt)
            .HasConversion(
                alt => DocumentJson.Serialize(alt),
                json => DocumentJson.Deserialize<Dictionary<string, string>>(json),
                new ValueComparer<IReadOnlyDictionary<string, string>>(
                    (left, right) => DocumentJson.AreEqual(left, right),
                    alt => alt.Count,
                    alt => alt.ToDictionary(entry => entry.Key, entry => entry.Value)))
            .HasColumnType(JsonColumns.Jsonb);

        builder.HasIndex(asset => asset.CreatedAt);
    }
}
