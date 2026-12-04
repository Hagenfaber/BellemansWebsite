using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Redirects;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Brickhouse.Database.EntityConfigurations;

public class RedirectConfiguration : IEntityTypeConfiguration<Redirect>
{
    public void Configure(EntityTypeBuilder<Redirect> builder)
    {
        builder.ToTable("redirects");

        builder.HasKey(redirect => redirect.Id);
        builder.Property(redirect => redirect.Id).ValueGeneratedNever();
        builder.Property(redirect => redirect.FromPath).HasMaxLength(SitePaths.MaxLength);
        builder.Property(redirect => redirect.ToPath).HasMaxLength(SitePaths.MaxLength);
        builder.Property(redirect => redirect.CreatedBy).HasMaxLength(JsonColumns.UserMaxLength);

        // The lookup when a path matches no page: exact match on the normalised path.
        builder.HasIndex(redirect => redirect.FromPath).IsUnique();
        builder.HasIndex(redirect => redirect.ToPath);
    }
}
