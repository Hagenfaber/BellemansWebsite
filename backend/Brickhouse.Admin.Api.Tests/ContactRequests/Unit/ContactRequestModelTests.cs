using AwesomeAssertions;
using Brickhouse.Database;
using Brickhouse.Domain.Contact;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;

namespace Brickhouse.Admin.Api.Tests.ContactRequests.Unit;

/// <summary>The contact tables as EF Core maps them; the model is built without a database.</summary>
public sealed class ContactRequestModelTests : IDisposable
{
    private readonly BrickhouseDbContext _context = new(
        new DbContextOptionsBuilder<BrickhouseDbContext>().UseNpgsql("Host=model.invalid").Options);

    public void Dispose() => _context.Dispose();

    [Fact]
    public void ContactRequest_MapsToContactRequestsWithSnakeCaseColumnsAndTheDueIndexes()
    {
        var entity = _context.Model.FindEntityType(typeof(ContactRequest))!;
        var notification = entity.FindNavigation(nameof(ContactRequest.Notification))!.TargetEntityType;
        var autoReply = entity.FindNavigation(nameof(ContactRequest.AutoReply))!.TargetEntityType;

        entity.GetTableName().Should().Be("contact_requests");
        notification.GetTableName().Should().Be("contact_requests");
        autoReply.GetTableName().Should().Be("contact_requests");
        Column(notification, nameof(ContactDelivery.NextAttemptAt)).Should().Be("next_attempt_at");
        Column(notification, nameof(ContactDelivery.ConsecutiveFailures)).Should().Be("consecutive_failures");
        Column(notification, nameof(ContactDelivery.Status)).Should().Be("status");
        Column(autoReply, nameof(ContactDelivery.Status)).Should().Be("auto_reply_status");
        Column(autoReply, nameof(ContactDelivery.NextAttemptAt)).Should().Be("auto_reply_next_attempt_at");
        notification.FindProperty(nameof(ContactDelivery.Status))!.GetMaxLength().Should().Be(10);
        entity.FindProperty(nameof(ContactRequest.Message))!.GetMaxLength().Should().Be(ContactRequest.MessageMaxLength);
        notification.GetIndexes().Single().GetDatabaseName().Should().Be("ix_contact_requests_status_next_attempt_at");
        autoReply.GetIndexes().Single().GetDatabaseName().Should().Be("ix_contact_requests_auto_reply_status_next_attempt_at");
        entity.GetIndexes().Select(index => string.Join(",", index.Properties.Select(property => property.Name)))
            .Should().Contain("CreatedAt");
    }

    [Fact]
    public void ContactEmailTemplate_IsUniquePerKindAndLanguage()
    {
        var entity = _context.Model.FindEntityType(typeof(ContactEmailTemplate))!;

        entity.GetTableName().Should().Be("contact_email_templates");
        var unique = entity.GetIndexes().Single(index => index.IsUnique);
        unique.Properties.Select(property => property.Name).Should().Equal("Kind", "LanguageCode");
    }

    [Fact]
    public void ContactDeliveryAttempt_BelongsToItsRequestAndIsDeletedWithIt()
    {
        var entity = _context.Model.FindEntityType(typeof(ContactDeliveryAttempt))!;

        entity.GetTableName().Should().Be("contact_delivery_attempts");
        var foreignKey = entity.GetForeignKeys().Should().ContainSingle().Subject;
        foreignKey.PrincipalEntityType.ClrType.Should().Be<ContactRequest>();
        foreignKey.DeleteBehavior.Should().Be(DeleteBehavior.Cascade);
        Column(entity, nameof(ContactDeliveryAttempt.ContactRequestId)).Should().Be("contact_request_id");
        entity.FindProperty(nameof(ContactDeliveryAttempt.ResponseText))!.GetMaxLength().Should().Be(ContactTexts.MaxLength);
        Column(entity, nameof(ContactDeliveryAttempt.Kind)).Should().Be("kind");
    }

    private static string? Column(IEntityType entity, string property) =>
        entity.FindProperty(property)!.GetColumnName(StoreObjectIdentifier.Table(entity.GetTableName()!, entity.GetSchema()));
}
