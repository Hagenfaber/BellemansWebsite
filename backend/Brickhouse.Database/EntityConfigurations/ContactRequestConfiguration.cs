using Brickhouse.Domain.Contact;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Brickhouse.Database.EntityConfigurations;

public class ContactRequestConfiguration : IEntityTypeConfiguration<ContactRequest>
{
    private const int StatusMaxLength = 10;

    public void Configure(EntityTypeBuilder<ContactRequest> builder)
    {
        builder.ToTable("contact_requests");

        builder.HasKey(request => request.Id);
        builder.Property(request => request.Id).ValueGeneratedNever();
        builder.Property(request => request.Name).HasMaxLength(ContactRequest.NameMaxLength);
        builder.Property(request => request.Email).HasMaxLength(ContactRequest.EmailMaxLength);
        builder.Property(request => request.Phone).HasMaxLength(ContactRequest.PhoneMaxLength);
        builder.Property(request => request.Message).HasMaxLength(ContactRequest.MessageMaxLength);
        builder.Property(request => request.Language).HasMaxLength(ContactRequest.LanguageMaxLength);
        builder.Property(request => request.PagePath).HasMaxLength(ContactRequest.PagePathMaxLength);
        builder.Property(request => request.LastError).HasMaxLength(ContactTexts.MaxLength);

        // By name, never by ordinal.
        builder.Property(request => request.Status).HasConversion<string>().HasMaxLength(StatusMaxLength);

        // Deleting a request (by an admin or the retention job) deletes its attempts in the database.
        builder.HasMany(request => request.DeliveryAttempts)
            .WithOne()
            .HasForeignKey(attempt => attempt.ContactRequestId)
            .OnDelete(DeleteBehavior.Cascade);
        builder.Navigation(request => request.DeliveryAttempts).UsePropertyAccessMode(PropertyAccessMode.Field);

        // The delivery job's query: pending requests whose next attempt is due.
        builder.HasIndex(request => new { request.Status, request.NextAttemptAt });

        // The admin's list (newest first) and the retention job's cut-off.
        builder.HasIndex(request => request.CreatedAt);
    }
}
