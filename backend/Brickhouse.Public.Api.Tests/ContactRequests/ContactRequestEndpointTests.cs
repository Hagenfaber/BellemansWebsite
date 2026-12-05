using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Brickhouse.Testing;

namespace Brickhouse.Public.Api.Tests.ContactRequests;

/// <summary>
/// <c>POST /api/contact-requests</c>: stored as pending, honeypot dropped, validation keys, the
/// per-visitor rate limit behind trusted proxies only, 503 without a database, never cached.
/// Each test sends from its own client address, so rate-limit buckets never collide.
/// </summary>
public class ContactRequestEndpointTests(ContactIntakeFixture fixture) : IClassFixture<ContactIntakeFixture>
{
    private const string Path = "/api/contact-requests";

    [Fact]
    public async Task A_valid_request_is_stored_as_pending_and_answered_202()
    {
        var response = await Client().PostAsJsonAsync(Path, Body(name: "Zelda Quixote", phone: " "));

        response.StatusCode.Should().Be(HttpStatusCode.Accepted);
        response.Headers.CacheControl!.NoStore.Should().BeTrue();
        var id = (await ReadJsonAsync(response)).GetProperty("id").GetGuid();
        var stored = await DatabaseRunner.ScalarAsync<string>(fixture.ConnectionString,
            $"SELECT status || '|' || name || '|' || coalesce(phone, 'none') || '|' || page_path FROM contact_requests WHERE id = '{id}'");
        stored.Should().Be("Pending|Zelda Quixote|none|/contact");
    }

    [Theory]
    [InlineData("nl", "Pending")]
    [InlineData("en", "none")]
    public async Task The_request_gets_an_automatic_reply_only_when_one_is_enabled_in_its_language(string language, string expected)
    {
        var response = await Client().PostAsJsonAsync(Path, Body(language: language));

        var id = (await ReadJsonAsync(response)).GetProperty("id").GetGuid();
        var stored = await DatabaseRunner.ScalarAsync<string>(fixture.ConnectionString,
            $"SELECT coalesce(auto_reply_status, 'none') FROM contact_requests WHERE id = '{id}'");
        stored.Should().Be(expected);
    }

    [Fact]
    public async Task A_filled_in_honeypot_is_answered_202_and_not_stored()
    {
        var name = $"Bot {Guid.NewGuid():N}";

        var response = await Client().PostAsJsonAsync(Path, Body(name: name, website: "https://spam.example"));

        response.StatusCode.Should().Be(HttpStatusCode.Accepted);
        var id = (await ReadJsonAsync(response)).GetProperty("id").GetGuid();
        id.Should().NotBeEmpty();
        var stored = await DatabaseRunner.ScalarAsync<long>(fixture.ConnectionString,
            $"SELECT count(*) FROM contact_requests WHERE id = '{id}' OR name = '{name}'");
        stored.Should().Be(0);
    }

    [Fact]
    public async Task Invalid_fields_are_a_400_with_contact_keys_per_field()
    {
        var response = await Client().PostAsJsonAsync(Path, Body(name: "", email: "not-an-address", message: new string('m', 5001)));

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        response.Content.Headers.ContentType!.MediaType.Should().Be("application/problem+json");
        response.Headers.CacheControl!.NoStore.Should().BeTrue();
        var problem = await ReadJsonAsync(response);
        problem.GetProperty("validationKeys").EnumerateArray().Select(key => key.GetString())
            .Should().BeEquivalentTo("contact.name.required", "contact.email.invalid", "contact.message.tooLong");
        problem.GetProperty("errors").EnumerateObject().Select(error => error.Name)
            .Should().BeEquivalentTo("name", "email", "message");
    }

    [Fact]
    public async Task The_sixth_request_from_one_client_within_the_window_is_a_429()
    {
        var client = Client();
        for (var index = 0; index < 5; index++)
        {
            (await client.PostAsJsonAsync(Path, Body())).StatusCode.Should().Be(HttpStatusCode.Accepted);
        }

        var response = await client.PostAsJsonAsync(Path, Body());

        response.StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
        response.Headers.CacheControl!.NoStore.Should().BeTrue();
        response.Headers.RetryAfter.Should().NotBeNull();
        (await ReadJsonAsync(response)).GetProperty("status").GetInt32().Should().Be(429);
    }

    [Fact]
    public async Task Behind_the_trusted_website_server_each_visitor_has_a_limit_of_their_own()
    {
        var visitor = ContactIntakeFixture.NewClientAddress();
        var first = fixture.CreateClientFrom(ContactIntakeFixture.WebsiteServer, visitor);
        for (var index = 0; index < 5; index++)
        {
            await first.PostAsJsonAsync(Path, Body());
        }

        var limited = await first.PostAsJsonAsync(Path, Body());
        var other = await fixture.CreateClientFrom(ContactIntakeFixture.WebsiteServer, ContactIntakeFixture.NewClientAddress())
            .PostAsJsonAsync(Path, Body());

        limited.StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
        other.StatusCode.Should().Be(HttpStatusCode.Accepted);
    }

    [Fact]
    public async Task An_untrusted_client_cannot_escape_its_limit_with_X_Forwarded_For()
    {
        var address = ContactIntakeFixture.NewClientAddress();
        var statuses = new List<HttpStatusCode>();
        for (var index = 0; index < 6; index++)
        {
            var client = fixture.CreateClientFrom(address, ContactIntakeFixture.NewClientAddress());
            statuses.Add((await client.PostAsJsonAsync(Path, Body())).StatusCode);
        }

        statuses.Should().Equal([.. Enumerable.Repeat(HttpStatusCode.Accepted, 5), HttpStatusCode.TooManyRequests]);
    }

    [Fact]
    public async Task Without_a_database_the_answer_is_a_503()
    {
        var response = await fixture.CreateClientWithoutDatabase().PostAsJsonAsync(Path, Body());

        response.StatusCode.Should().Be(HttpStatusCode.ServiceUnavailable);
        response.Content.Headers.ContentType!.MediaType.Should().Be("application/problem+json");
        response.Headers.CacheControl!.NoStore.Should().BeTrue();
        (await ReadJsonAsync(response)).GetProperty("status").GetInt32().Should().Be(503);
    }

    private HttpClient Client() => fixture.CreateClientFrom(ContactIntakeFixture.NewClientAddress());

    private static object Body(
        string name = "Jan Peeters", string email = "jan.peeters@example.com", string? phone = null,
        string message = "Ik wil graag een afspraak.", string? website = null, string language = "nl") =>
        new { name, email, phone, message, language, pagePath = "/contact", website };

    private static async Task<JsonElement> ReadJsonAsync(HttpResponseMessage response) =>
        await response.Content.ReadFromJsonAsync<JsonElement>();
}
