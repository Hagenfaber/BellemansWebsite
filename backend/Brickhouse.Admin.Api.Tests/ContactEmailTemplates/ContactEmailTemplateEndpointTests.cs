using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Brickhouse.Admin.Api.ContactRequests;
using Brickhouse.Admin.Api.Tests.ContactRequests.Unit;
using Brickhouse.Admin.Api.Tests.Infrastructure;
using Brickhouse.Domain.Contact;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Hosting;

namespace Brickhouse.Admin.Api.Tests.ContactEmailTemplates;

/// <summary>The Admin API with a sender that records what it would send, and no delivery jobs.</summary>
public sealed class ContactEmailTemplatesFixture : AdminApiFixture
{
    internal RecordingContactSender Sender { get; } = new(TimeProvider.System, new ContactEvents());

    protected override void ConfigureServices(IServiceCollection services)
    {
        services.Replace(ServiceDescriptor.Singleton<IContactEmailSender>(Sender));
        var jobs = services.Where(descriptor => descriptor.ServiceType == typeof(IHostedService)
            && (descriptor.ImplementationType == typeof(ContactRequestDispatcher)
                || descriptor.ImplementationType == typeof(ContactRequestRetentionJob)))
            .ToList();
        foreach (var job in jobs)
        {
            services.Remove(job);
        }
    }
}

/// <summary>
/// The e-mail template endpoints over the test site, which seeds a notification and an enabled Dutch
/// automatic reply. Tests in the class share the database: each restores what it relies on.
/// </summary>
public class ContactEmailTemplateEndpointTests(ContactEmailTemplatesFixture fixture) : IClassFixture<ContactEmailTemplatesFixture>
{
    private const string Path = "/api/contact-email-templates";

    private HttpClient Admin => fixture.CreateClient(TestUser.Admin);

    [Fact]
    public async Task Get_lists_the_seeded_notification_the_placeholders_and_a_reply_per_language()
    {
        var templates = await (await Admin.GetAsync(Path)).ReadJsonAsync();

        templates.GetProperty("placeholders").EnumerateArray().Select(name => name.GetString())
            .Should().Equal("name", "email", "phone", "message", "time", "page", "language");
        var replies = templates.GetProperty("autoReplies").EnumerateArray().ToList();
        replies.Select(reply => reply.GetProperty("languageCode").GetString()).Should().Equal("nl", "en", "fr");
        replies[0].GetProperty("enabled").GetBoolean().Should().BeTrue();
        replies[0].GetProperty("kind").GetString().Should().Be("autoReply");
        replies[0].GetProperty("subject").GetString().Should().Be("Bedankt, {{ name }}");
        replies[0].GetProperty("updatedBy").GetString().Should().Be("seed");
        replies[1].GetProperty("enabled").GetBoolean().Should().BeFalse();
        replies[1].GetProperty("subject").GetString().Should().BeEmpty();
        replies[1].GetProperty("html").GetString().Should().BeEmpty();
        replies[1].GetProperty("updatedAt").ValueKind.Should().Be(JsonValueKind.Null);
        replies[1].GetProperty("updatedBy").ValueKind.Should().Be(JsonValueKind.Null);
        replies[1].GetProperty("isDefault").GetBoolean().Should().BeFalse();
    }

    [Fact]
    public async Task Saving_and_resetting_the_notification_records_the_activity()
    {
        var saved = await Admin.PutAsJsonAsync($"{Path}/notification", new { subject = "Van {{name}}", html = "<p>{{message}}</p>" });

        saved.StatusCode.Should().Be(HttpStatusCode.OK);
        var template = await saved.ReadJsonAsync();
        template.GetProperty("kind").GetString().Should().Be("notification");
        template.GetProperty("languageCode").ValueKind.Should().Be(JsonValueKind.Null);
        template.GetProperty("enabled").GetBoolean().Should().BeTrue();
        template.GetProperty("isDefault").GetBoolean().Should().BeFalse();
        template.GetProperty("updatedBy").GetString().Should().Be(TestUser.Admin.Name);

        var reset = await Admin.DeleteAsync($"{Path}/notification");

        reset.StatusCode.Should().Be(HttpStatusCode.NoContent);
        var notification = (await (await Admin.GetAsync(Path)).ReadJsonAsync()).GetProperty("notification");
        notification.GetProperty("isDefault").GetBoolean().Should().BeTrue();
        notification.GetProperty("subject").GetString().Should().Be(ContactEmailDefaults.NotificationSubject);
        (await fixture.CountAsync("action = 'contactEmail.updated' AND target_type = 'contactEmail'")).Should().BeGreaterThanOrEqualTo(1);
        (await fixture.CountAsync("action = 'contactEmail.reset'")).Should().BeGreaterThanOrEqualTo(1);
    }

    [Fact]
    public async Task An_invalid_template_is_a_400_naming_the_field_and_the_placeholder()
    {
        var response = await Admin.PutAsJsonAsync($"{Path}/notification", new { subject = "", html = "<p>{{ naam }}</p>" });

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        var problem = await response.ReadJsonAsync();
        problem.ValidationKeys().Should().BeEquivalentTo("contactEmail.subject.required", "contactEmail.placeholder.unknown");
        problem.GetProperty("errors").GetProperty("html")[0].GetString().Should().Contain("{{ naam }}");
        problem.GetProperty("errors").TryGetProperty("subject", out _).Should().BeTrue();
    }

    [Fact]
    public async Task A_too_long_template_is_a_400()
    {
        var response = await Admin.PutAsJsonAsync($"{Path}/notification", new { subject = new string('s', 201), html = "<p>x</p>" });

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await response.ReadJsonAsync()).ValidationKeys().Should().Equal("contactEmail.subject.tooLong");
    }

    [Fact]
    public async Task An_automatic_reply_is_saved_per_language_and_needs_content_only_when_enabled()
    {
        var disabled = await Admin.PutAsJsonAsync($"{Path}/auto-reply/fr", new { enabled = false, subject = "", html = "" });
        var enabledEmpty = await Admin.PutAsJsonAsync($"{Path}/auto-reply/fr", new { enabled = true, subject = "", html = "" });
        var enabled = await Admin.PutAsJsonAsync($"{Path}/auto-reply/fr", new { enabled = true, subject = "Merci, {{name}}", html = "<p>Merci</p>" });

        disabled.StatusCode.Should().Be(HttpStatusCode.OK);
        enabledEmpty.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await enabledEmpty.ReadJsonAsync()).ValidationKeys().Should().BeEquivalentTo("contactEmail.subject.required", "contactEmail.html.required");
        enabled.StatusCode.Should().Be(HttpStatusCode.OK);
        var template = await enabled.ReadJsonAsync();
        template.GetProperty("languageCode").GetString().Should().Be("fr");
        template.GetProperty("enabled").GetBoolean().Should().BeTrue();
        (await fixture.CountAsync("action = 'contactEmail.updated' AND target_label = 'Auto-reply (fr)'")).Should().Be(2);

        await Admin.PutAsJsonAsync($"{Path}/auto-reply/fr", new { enabled = false, subject = "", html = "" });
    }

    [Fact]
    public async Task An_automatic_reply_in_a_language_the_site_does_not_have_is_a_404()
    {
        var response = await Admin.PutAsJsonAsync($"{Path}/auto-reply/de", new { enabled = true, subject = "Danke", html = "<p>Danke</p>" });

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await response.ReadJsonAsync()).ValidationKeys().Should().Equal("contactEmail.language.unknown");
    }

    [Fact]
    public async Task Preview_renders_with_the_sample_message_and_keeps_data_images()
    {
        var response = await Admin.PostAsJsonAsync($"{Path}/preview", new
        {
            kind = "autoReply",
            subject = "Bedankt, {{ name }}",
            html = """<img src="data:image/png;base64,iVBORw0K"><p>{{message}}</p><p>{{email}} {{phone}} {{page}} {{language}}</p>""",
        });

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var preview = await response.ReadJsonAsync();
        preview.GetProperty("subject").GetString().Should().Be("Bedankt, Jan Peeters");
        preview.GetProperty("html").GetString().Should().Be(
            """<img src="data:image/png;base64,iVBORw0K"><p>Hallo,<br>Ik had graag een offerte voor een nieuwe website.</p>"""
            + "<p>jan.peeters@example.com 0470 12 34 56 /contact nl</p>");
    }

    [Fact]
    public async Task Preview_with_an_unknown_placeholder_is_a_400()
    {
        var response = await Admin.PostAsJsonAsync($"{Path}/preview", new { kind = "notification", subject = "{{Name}}", html = "" });

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await response.ReadJsonAsync()).ValidationKeys().Should().Equal("contactEmail.placeholder.unknown");
    }

    [Fact]
    public async Task Test_sends_the_saved_automatic_reply_to_the_recipients_and_answers_the_providers_reply()
    {
        var response = await Admin.PostAsJsonAsync($"{Path}/test", new { kind = "autoReply", languageCode = "nl" });

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var answer = await response.ReadJsonAsync();
        answer.GetProperty("success").GetBoolean().Should().BeTrue();
        answer.GetProperty("statusCode").GetInt32().Should().Be(202);
        answer.GetProperty("responseText").GetString().Should().Be("Accepted");
        var email = fixture.Sender.Sends.Select(send => send.Email).Last(sent => sent.Kind == ContactEmailKind.AutoReply);
        email.Subject.Should().Be("Bedankt, Jan Peeters");
        email.Html.Should().Contain("<p>Hey Jan Peeters,</p>");
        email.To.Should().BeNull("a test goes to the configured recipients, never to a visitor");
        email.ReplyTo.Should().BeNull();
        (await fixture.CountAsync("action = 'contactEmail.tested'")).Should().BeGreaterThanOrEqualTo(1);
    }

    [Fact]
    public async Task Test_of_an_automatic_reply_that_is_not_saved_is_a_400()
    {
        var response = await Admin.PostAsJsonAsync($"{Path}/test", new { kind = "autoReply", languageCode = "en" });

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await response.ReadJsonAsync()).ValidationKeys().Should().Equal("contactEmail.notSaved");
    }

    public static TheoryData<string, string> Endpoints() => new()
    {
        { "GET", Path },
        { "PUT", $"{Path}/notification" },
        { "DELETE", $"{Path}/notification" },
        { "PUT", $"{Path}/auto-reply/nl" },
        { "POST", $"{Path}/preview" },
        { "POST", $"{Path}/test" },
    };

    [Theory]
    [MemberData(nameof(Endpoints))]
    public async Task Only_content_admins_may_read_or_change_the_templates(string method, string path)
    {
        var anonymous = await Send(fixture.CreateClient(null), method, path);
        var editor = await Send(fixture.CreateClient(TestUser.Editor), method, path);
        var noRole = await Send(fixture.CreateClient(TestUser.NoRole), method, path);

        anonymous.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        editor.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        noRole.StatusCode.Should().Be(HttpStatusCode.Forbidden);
    }

    private static Task<HttpResponseMessage> Send(HttpClient client, string method, string path) =>
        client.SendAsync(new HttpRequestMessage(new HttpMethod(method), path) { Content = JsonContent.Create(new { }) });
}

internal static class ContactEmailTemplatesFixtureExtensions
{
    public static Task<long> CountAsync(this ContactEmailTemplatesFixture fixture, string where) =>
        Brickhouse.Testing.DatabaseRunner.ScalarAsync<long>(fixture.ConnectionString, $"SELECT count(*) FROM activity_entries WHERE {where}");
}
