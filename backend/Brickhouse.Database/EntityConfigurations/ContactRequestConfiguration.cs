using Brickhouse.Domain.Contact;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Brickhouse.Database.EntityConfigurations;

public class ContactRequestConfiguration : IEntityTypeConfiguration<ContactRequest>
{
    private const int StatusMaxLength = 10;
    private const string AutoReplyPrefix = "auto_reply_";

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
        builder.Ignore(request => request.PersonalData);

        // The notification keeps the columns the request had before there were two e-mails (status,
        // attempts, next_attempt_at, …); the automatic reply's are the same with an auto_reply_ prefix.
        builder.OwnsOne(request => request.Notification, delivery => MapDelivery(delivery, string.Empty));
        builder.Navigation(request => request.Notification).IsRequired();
        builder.OwnsOne(request => request.AutoReply, delivery => MapDelivery(delivery, AutoReplyPrefix));

        // Deleting a request (by an admin or the retention job) deletes its attempts in the database.
        builder.HasMany(request => request.DeliveryAttempts)
            .WithOne()
            .HasForeignKey(attempt => attempt.ContactRequestId)
            .OnDelete(DeleteBehavior.Cascade);
        builder.Navigation(request => request.DeliveryAttempts).UsePropertyAccessMode(PropertyAccessMode.Field);

        // The admin's list (newest first) and the retention job's cut-off.
        builder.HasIndex(request => request.CreatedAt);
    }

    private static void MapDelivery(OwnedNavigationBuilder<ContactRequest, ContactDelivery> delivery, string prefix)
    {
        // By name, never by ordinal.
        delivery.Property(state => state.Status).HasColumnName($"{prefix}status").HasConversion<string>().HasMaxLength(StatusMaxLength);
        delivery.Property(state => state.Attempts).HasColumnName($"{prefix}attempts");
        delivery.Property(state => state.ConsecutiveFailures).HasColumnName($"{prefix}consecutive_failures");
        delivery.Property(state => state.NextAttemptAt).HasColumnName($"{prefix}next_attempt_at");
        delivery.Property(state => state.SentAt).HasColumnName($"{prefix}sent_at");
        delivery.Property(state => state.LastError).HasColumnName($"{prefix}last_error").HasMaxLength(ContactTexts.MaxLength);
        delivery.Ignore(state => state.IsFailed);

        // The delivery job's query: pending deliveries whose next attempt is due.
        delivery.HasIndex(state => new { state.Status, state.NextAttemptAt })
            .HasDatabaseName($"ix_contact_requests_{prefix}status_next_attempt_at");
    }
}
