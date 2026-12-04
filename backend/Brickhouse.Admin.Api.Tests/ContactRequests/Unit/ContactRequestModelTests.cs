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
    public void ContactRequest_MapsToContactRequestsWithSnakeCaseColumnsAndTheDueIndex()
    {
        var entity = _context.Model.FindEntityType(typeof(ContactRequest))!;

        entity.GetTableName().Should().Be("contact_requests");
        Column(entity, nameof(ContactRequest.NextAttemptAt)).Should().Be("next_attempt_at");
        Column(entity, nameof(ContactRequest.ConsecutiveFailures)).Should().Be("consecutive_failures");
        entity.FindProperty(nameof(ContactRequest.Status))!.GetMaxLength().Should().Be(10);
        entity.FindProperty(nameof(ContactRequest.Message))!.GetMaxLength().Should().Be(ContactRequest.MessageMaxLength);
        entity.GetIndexes().Select(index => string.Join(",", index.Properties.Select(property => property.Name)))
            .Should().Contain(["Status,NextAttemptAt", "CreatedAt"]);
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
    }

    private static string? Column(IEntityType entity, string property) =>
        entity.FindProperty(property)!.GetColumnName(StoreObjectIdentifier.Table(entity.GetTableName()!, entity.GetSchema()));
}
