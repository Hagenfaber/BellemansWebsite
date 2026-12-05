using Brickhouse.Domain.Contact;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Brickhouse.Database.EntityConfigurations;

/// <summary>The attempts of a contact request; the relationship is configured on <see cref="ContactRequestConfiguration"/>.</summary>
public class ContactDeliveryAttemptConfiguration : IEntityTypeConfiguration<ContactDeliveryAttempt>
{
    private const int ErrorKindMaxLength = 10;
    private const int KindMaxLength = 20;

    public void Configure(EntityTypeBuilder<ContactDeliveryAttempt> builder)
    {
        builder.ToTable("contact_delivery_attempts");

        builder.HasKey(attempt => attempt.Id);
        builder.Property(attempt => attempt.Id).ValueGeneratedNever();
        builder.Property(attempt => attempt.ResponseText).HasMaxLength(ContactTexts.MaxLength);

        // By name, never by ordinal.
        builder.Property(attempt => attempt.ErrorKind).HasConversion<string>().HasMaxLength(ErrorKindMaxLength);

        // Attempts from before the automatic reply existed were all notifications.
        builder.Property(attempt => attempt.Kind)
            .HasConversion<string>()
            .HasMaxLength(KindMaxLength)
            .HasDefaultValue(ContactEmailKind.Notification)
            .HasSentinel((ContactEmailKind)(-1));
    }
}
