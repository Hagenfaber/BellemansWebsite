using Brickhouse.Domain.Contact;
using Brickhouse.Domain.Languages;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Brickhouse.Database.EntityConfigurations;

public class ContactEmailTemplateConfiguration : IEntityTypeConfiguration<ContactEmailTemplate>
{
    private const int KindMaxLength = 20;

    public void Configure(EntityTypeBuilder<ContactEmailTemplate> builder)
    {
        builder.ToTable("contact_email_templates");

        builder.HasKey(template => template.Id);
        builder.Property(template => template.Id).ValueGeneratedNever();

        // By name, never by ordinal.
        builder.Property(template => template.Kind).HasConversion<string>().HasMaxLength(KindMaxLength);
        builder.Property(template => template.LanguageCode).HasMaxLength(Language.CodeMaxLength);
        builder.Property(template => template.Subject).HasMaxLength(ContactEmailTemplate.SubjectMaxLength);
        builder.Property(template => template.Html).HasMaxLength(ContactEmailTemplate.HtmlMaxLength);
        builder.Property(template => template.UpdatedBy).HasMaxLength(JsonColumns.UserMaxLength);

        // Deleting a language takes its automatic reply with it.
        builder.HasOne<Language>()
            .WithMany()
            .HasForeignKey(template => template.LanguageCode)
            .HasPrincipalKey(language => language.Code)
            .OnDelete(DeleteBehavior.Cascade)
            .HasConstraintName("fk_contact_email_templates_languages_language_code");

        // One notification (its language is null, so nulls must count as equal) and one reply per language.
        builder.HasIndex(template => new { template.Kind, template.LanguageCode }).IsUnique().AreNullsDistinct(false);
    }
}
