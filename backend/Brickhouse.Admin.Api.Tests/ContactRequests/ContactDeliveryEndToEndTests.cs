using AwesomeAssertions;
using Brickhouse.Infrastructure.Contact;
using Brickhouse.Testing;

namespace Brickhouse.Admin.Api.Tests.ContactRequests;

/// <summary>
/// The delivery jobs against the real database and the Log sender: a due request is sent and its
/// attempt saved; old requests are purged with their attempts. A database of its own, so the
/// dispatcher sees only the requests these tests arrange.
/// </summary>
public class ContactDeliveryEndToEndTests(ContactAdminApiFixture fixture) : IClassFixture<ContactAdminApiFixture>
{
    [Fact]
    public async Task The_dispatcher_delivers_due_requests_and_saves_each_attempt()
    {
        var due = await fixture.InsertRequestAsync("Pending", DateTime.UtcNow.AddMinutes(-1));
        var later = await fixture.InsertRequestAsync("Pending", DateTime.UtcNow, nextAttemptAt: DateTime.UtcNow.AddHours(1));

        await fixture.CreateDispatcher().RunOnceAsync(CancellationToken.None);

        var state = await DatabaseRunner.ScalarAsync<string>(fixture.ConnectionString,
            $"SELECT status || '|' || attempts || '|' || (sent_at IS NOT NULL) || '|' || (next_attempt_at IS NULL) FROM contact_requests WHERE id = '{due}'");
        state.Should().Be("Sent|1|true|true");
        var attempt = await DatabaseRunner.ScalarAsync<string>(fixture.ConnectionString,
            $"SELECT success || '|' || error_kind || '|' || response_text FROM contact_delivery_attempts WHERE contact_request_id = '{due}'");
        attempt.Should().Be($"true|None|{LogContactNotificationSender.ResponseText}");
        (await fixture.CountAsync("contact_delivery_attempts", $"contact_request_id = '{later}'")).Should().Be(0);
    }

    [Fact]
    public async Task The_retention_job_deletes_old_requests_with_their_attempts()
    {
        var old = await fixture.InsertRequestAsync("Sent", DateTime.UtcNow.AddDays(-91), attempts: 1);
        await fixture.InsertAttemptAsync(old, DateTime.UtcNow.AddDays(-91), true, 202, "Accepted", "None");
        var recent = await fixture.InsertRequestAsync("Sent", DateTime.UtcNow.AddDays(-89), attempts: 1);

        await fixture.CreateRetentionJob().RunOnceAsync(CancellationToken.None);

        (await fixture.CountAsync("contact_requests", $"id = '{old}'")).Should().Be(0);
        (await fixture.CountAsync("contact_delivery_attempts", $"contact_request_id = '{old}'")).Should().Be(0);
        (await fixture.CountAsync("contact_requests", $"id = '{recent}'")).Should().Be(1);
    }
}
