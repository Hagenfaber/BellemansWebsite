using System.Net;
using System.Text.Json;
using AwesomeAssertions;
using Brickhouse.Admin.Api.Tests.Infrastructure;

namespace Brickhouse.Admin.Api.Tests.ContactRequests;

/// <summary>The messages endpoints, content admins only. Each test arranges its own requests.</summary>
public class ContactRequestEndpointTests(ContactAdminApiFixture fixture) : IClassFixture<ContactAdminApiFixture>
{
    private const string Path = "/api/contact-requests";

    private HttpClient Admin => fixture.CreateClient(TestUser.Admin);

    [Fact]
    public async Task List_is_newest_first_with_the_total_and_filters_on_status()
    {
        var older = await fixture.InsertRequestAsync("Failed", DateTime.UtcNow.AddYears(1), lastError: "HTTP 403: ErrorAccessDenied");
        var newer = await fixture.InsertRequestAsync("Failed", DateTime.UtcNow.AddYears(1).AddMinutes(1), lastError: "HTTP 404: ErrorInvalidUser");
        await fixture.InsertRequestAsync("Pending");

        var failed = await (await Admin.GetAsync($"{Path}?status=failed&take=2")).ReadJsonAsync();
        var all = await (await Admin.GetAsync($"{Path}?take=1&skip=1")).ReadJsonAsync();

        var items = failed.GetProperty("items").EnumerateArray().ToList();
        items.Select(item => item.GetProperty("id").GetGuid()).Should().Equal(newer, older);
        items.Should().AllSatisfy(item => item.GetProperty("status").GetString().Should().Be("failed"));
        items[0].GetProperty("lastError").GetString().Should().Be("HTTP 404: ErrorInvalidUser");
        items[0].GetProperty("name").GetString().Should().Be("Zelda Quixote");
        items[0].GetProperty("email").GetString().Should().Be("zelda.quixote@example.com");
        items[0].TryGetProperty("message", out _).Should().BeFalse();
        failed.GetProperty("total").GetInt32().Should().BeGreaterThanOrEqualTo(2);
        all.GetProperty("items").GetArrayLength().Should().Be(1);
        all.GetProperty("items")[0].GetProperty("id").GetGuid().Should().Be(older);
        all.GetProperty("total").GetInt32().Should().BeGreaterThanOrEqualTo(3);
    }

    [Fact]
    public async Task Detail_has_the_message_and_every_attempt_oldest_first()
    {
        var at = DateTime.UtcNow.AddMinutes(-10);
        var id = await fixture.InsertRequestAsync("Failed", at, attempts: 2, lastError: "HTTP 403: ErrorAccessDenied");
        await fixture.InsertAttemptAsync(id, at.AddMinutes(1), false, 403, "ErrorAccessDenied: Access is denied.", "Permanent");
        await fixture.InsertAttemptAsync(id, at, false, null, "Microsoft did not answer within 15 s.", "Transient");

        var response = await Admin.GetAsync($"{Path}/{id}");

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var detail = await response.ReadJsonAsync();
        detail.GetProperty("message").GetString().Should().Be("Geheim bericht");
        detail.GetProperty("phone").GetString().Should().Be("+32 470 99 88 77");
        detail.GetProperty("language").GetString().Should().Be("nl");
        detail.GetProperty("pagePath").GetString().Should().Be("/contact");
        detail.GetProperty("attempts").GetInt32().Should().Be(2);
        var attempts = detail.GetProperty("deliveryAttempts").EnumerateArray().ToList();
        attempts.Select(attempt => attempt.GetProperty("errorKind").GetString()).Should().Equal("transient", "permanent");
        attempts[0].GetProperty("statusCode").ValueKind.Should().Be(JsonValueKind.Null);
        attempts[1].GetProperty("statusCode").GetInt32().Should().Be(403);
        attempts[1].GetProperty("responseText").GetString().Should().Be("ErrorAccessDenied: Access is denied.");
        attempts[1].GetProperty("durationMs").GetInt32().Should().Be(120);
        attempts[1].GetProperty("success").GetBoolean().Should().BeFalse();
    }

    [Fact]
    public async Task List_and_detail_show_the_automatic_reply_and_each_attempts_kind()
    {
        var at = DateTime.UtcNow.AddDays(-30);
        var withReply = await fixture.InsertRequestAsync("Sent", at, attempts: 1, autoReplyStatus: "Failed");
        var withoutReply = await fixture.InsertRequestAsync("Sent", at.AddMinutes(-1), attempts: 1);
        await fixture.InsertAttemptAsync(withReply, at, true, 202, "Accepted", "None");
        await fixture.InsertAttemptAsync(withReply, at.AddSeconds(1), false, 400, "ErrorInvalidRecipients", "Permanent", "AutoReply");

        var list = await (await Admin.GetAsync($"{Path}?take=200")).ReadJsonAsync();
        var detail = await (await Admin.GetAsync($"{Path}/{withReply}")).ReadJsonAsync();
        var plain = await (await Admin.GetAsync($"{Path}/{withoutReply}")).ReadJsonAsync();

        list.GetProperty("items").Single("id", withReply.ToString()).GetProperty("autoReplyStatus").GetString().Should().Be("failed");
        list.GetProperty("items").Single("id", withoutReply.ToString()).GetProperty("autoReplyStatus").ValueKind.Should().Be(JsonValueKind.Null);
        detail.GetProperty("status").GetString().Should().Be("sent");
        var reply = detail.GetProperty("autoReply");
        reply.GetProperty("status").GetString().Should().Be("failed");
        reply.GetProperty("attempts").GetInt32().Should().Be(1);
        reply.GetProperty("lastError").GetString().Should().Be("HTTP 400: ErrorInvalidRecipients");
        reply.GetProperty("sentAt").ValueKind.Should().Be(JsonValueKind.Null);
        reply.GetProperty("nextAttemptAt").ValueKind.Should().Be(JsonValueKind.Null);
        detail.GetProperty("deliveryAttempts").EnumerateArray().Select(attempt => attempt.GetProperty("kind").GetString())
            .Should().Equal("notification", "autoReply");
        plain.GetProperty("autoReply").ValueKind.Should().Be(JsonValueKind.Null);
    }

    [Fact]
    public async Task Retry_queues_every_failed_email_of_the_request()
    {
        var bothFailed = await fixture.InsertRequestAsync("Failed", attempts: 1, lastError: "HTTP 403: ErrorAccessDenied", autoReplyStatus: "Failed");
        var replyFailed = await fixture.InsertRequestAsync("Sent", attempts: 1, autoReplyStatus: "Failed");

        (await Admin.PostAsync($"{Path}/{bothFailed}/retry", null)).StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await Admin.PostAsync($"{Path}/{replyFailed}/retry", null)).StatusCode.Should().Be(HttpStatusCode.NoContent);

        var both = await (await Admin.GetAsync($"{Path}/{bothFailed}")).ReadJsonAsync();
        var reply = await (await Admin.GetAsync($"{Path}/{replyFailed}")).ReadJsonAsync();
        both.GetProperty("status").GetString().Should().Be("pending");
        both.GetProperty("autoReply").GetProperty("status").GetString().Should().Be("pending");
        reply.GetProperty("status").GetString().Should().Be("sent");
        reply.GetProperty("autoReply").GetProperty("status").GetString().Should().Be("pending");
        reply.GetProperty("autoReply").GetProperty("nextAttemptAt").GetDateTime().Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromMinutes(1));
    }

    [Fact]
    public async Task An_unknown_id_is_a_404()
    {
        var id = Guid.NewGuid();

        (await Admin.GetAsync($"{Path}/{id}")).StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await Admin.PostAsync($"{Path}/{id}/retry", null)).StatusCode.Should().Be(HttpStatusCode.NotFound);
        var deleted = await Admin.DeleteAsync($"{Path}/{id}");
        deleted.StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await deleted.ReadJsonAsync()).ValidationKeys().Should().Equal("contact.notFound");
    }

    [Fact]
    public async Task Retry_queues_a_failed_request_and_records_the_activity()
    {
        var id = await fixture.InsertRequestAsync("Failed", attempts: 1, lastError: "HTTP 403: ErrorAccessDenied");

        var response = await Admin.PostAsync($"{Path}/{id}/retry", null);

        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
        var detail = await (await Admin.GetAsync($"{Path}/{id}")).ReadJsonAsync();
        detail.GetProperty("status").GetString().Should().Be("pending");
        detail.GetProperty("nextAttemptAt").GetDateTime().Should().BeCloseTo(DateTime.UtcNow, TimeSpan.FromMinutes(1));
        (await fixture.CountAsync("activity_entries", $"action = 'contact.retried' AND target_id = '{id}' AND target_type = 'contactRequest'"))
            .Should().Be(1);
    }

    [Fact]
    public async Task Retry_of_a_request_that_has_not_failed_is_a_400()
    {
        var id = await fixture.InsertRequestAsync("Sent", attempts: 1);

        var response = await Admin.PostAsync($"{Path}/{id}/retry", null);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await response.ReadJsonAsync()).ValidationKeys().Should().Equal("contact.retryNotAllowed");
    }

    [Fact]
    public async Task Delete_removes_the_request_with_its_attempts_and_records_the_activity()
    {
        var id = await fixture.InsertRequestAsync("Failed", attempts: 1, lastError: "HTTP 404: ErrorInvalidUser");
        await fixture.InsertAttemptAsync(id, DateTime.UtcNow, false, 404, "ErrorInvalidUser", "Permanent");

        var response = await Admin.DeleteAsync($"{Path}/{id}");

        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await fixture.CountAsync("contact_requests", $"id = '{id}'")).Should().Be(0);
        (await fixture.CountAsync("contact_delivery_attempts", $"contact_request_id = '{id}'")).Should().Be(0);
        (await fixture.CountAsync("activity_entries", $"action = 'contact.deleted' AND target_id = '{id}'")).Should().Be(1);
    }

    [Fact]
    public async Task Summary_counts_pending_and_failed_and_names_the_retention_period()
    {
        var before = await (await Admin.GetAsync($"{Path}/summary")).ReadJsonAsync();
        await fixture.InsertRequestAsync("Pending");
        await fixture.InsertRequestAsync("Failed", lastError: "HTTP 400: ErrorInvalidRecipients");
        await fixture.InsertRequestAsync("Sent");

        var after = await (await Admin.GetAsync($"{Path}/summary")).ReadJsonAsync();

        after.GetProperty("pending").GetInt32().Should().Be(before.GetProperty("pending").GetInt32() + 1);
        after.GetProperty("failed").GetInt32().Should().Be(before.GetProperty("failed").GetInt32() + 1);
        after.GetProperty("retentionDays").GetInt32().Should().Be(90);
    }

    public static TheoryData<string, string> Endpoints() => new()
    {
        { "GET", Path },
        { "GET", $"{Path}/summary" },
        { "GET", $"{Path}/{Guid.Empty}" },
        { "POST", $"{Path}/{Guid.Empty}/retry" },
        { "DELETE", $"{Path}/{Guid.Empty}" },
    };

    [Theory]
    [MemberData(nameof(Endpoints))]
    public async Task Only_content_admins_may_read_or_change_messages(string method, string path)
    {
        var anonymous = await fixture.CreateClient(null).SendAsync(new HttpRequestMessage(new HttpMethod(method), path));
        var editor = await fixture.CreateClient(TestUser.Editor).SendAsync(new HttpRequestMessage(new HttpMethod(method), path));
        var noRole = await fixture.CreateClient(TestUser.NoRole).SendAsync(new HttpRequestMessage(new HttpMethod(method), path));
        var adminOnly = await fixture.CreateClient(TestUser.AdminOnly).SendAsync(new HttpRequestMessage(new HttpMethod(method), path));

        anonymous.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        editor.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        noRole.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        adminOnly.StatusCode.Should().NotBe(HttpStatusCode.Unauthorized).And.NotBe(HttpStatusCode.Forbidden);
    }
}
