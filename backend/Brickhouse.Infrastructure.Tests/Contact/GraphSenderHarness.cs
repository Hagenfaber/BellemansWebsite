using System.Net;
using System.Text.Json;
using Azure.Core.Pipeline;
using Brickhouse.Domain.Contact;
using Brickhouse.Infrastructure.Contact;
using Microsoft.Extensions.Options;

namespace Brickhouse.Infrastructure.Tests.Contact;

/// <summary>
/// A <see cref="GraphContactEmailSender"/> wired to a fake token endpoint and a fake Graph, with
/// a visitor whose details are distinctive enough to find in any log line.
/// </summary>
internal sealed class GraphSenderHarness
{
    public const string TenantId = "0b1c2d3e-4f50-6172-8394-a5b6c7d8e9f0";
    public const string AccessToken = "test-access-token";
    public const string SenderMailbox = "website@example.org";
    public const string GraphRequestId = "4d1b2c3a-0000-4000-8000-000000000001";

    /// <summary>The visitor's details; none of them may ever reach a log.</summary>
    public static readonly string[] PersonalValues = ["Zelda", "Quixote", "zelda.quixote", "99 88 77", "Geheim"];

    public static readonly DateTime CreatedAt = new(2026, 7, 1, 21, 30, 0, DateTimeKind.Utc);

    public HttpStub Token { get; } = new((request, _) => Task.FromResult(EntraId(request, TokenResponse())));

    public HttpStub Graph { get; } = new((_, _) => Task.FromResult(Accepted()));

    public TestLogger<GraphContactEmailSender> Logger { get; } = new();

    /// <summary>A fresh client id per harness, so no token cache is shared between tests.</summary>
    public GraphMailOptions Options { get; } = new()
    {
        TenantId = TenantId,
        ClientId = Guid.NewGuid().ToString(),
        ClientSecret = "test-client-secret",
        SenderMailbox = SenderMailbox,
        Recipients = ["office@example.org, owner@example.org", " office@example.org ", ""],
        TimeoutSeconds = 5,
    };

    public ContactRequest Request { get; } = CreateRequest();

    /// <summary>The request's notification with the built-in template.</summary>
    public ContactEmail Notification => EmailOf(Request, ContactEmailKind.Notification);

    /// <summary>The request's automatic reply with a one-line template.</summary>
    public ContactEmail AutoReply => ContactEmail.For(
        Request, ContactEmailKind.AutoReply, ContactEmailRenderer.Render(new("Bedankt, {{name}}", "<p>Hey {{name}}</p>"), Request));

    public static ContactEmail EmailOf(ContactRequest request, ContactEmailKind kind) => ContactEmail.For(
        request,
        kind,
        ContactEmailRenderer.Render(new(ContactEmailDefaults.NotificationSubject, ContactEmailDefaults.NotificationHtml), request));

    public GraphContactEmailSender CreateSender(TimeProvider? time = null) => new(
        new StubHttpClientFactory(Graph),
        new GraphCredentialFactory(new HttpClientTransport(Token)),
        Microsoft.Extensions.Options.Options.Create(new ContactRequestsOptions { Sender = ContactSenderKind.Graph, Graph = Options }),
        time ?? TimeProvider.System,
        Logger);

    public Task<ContactDeliveryResult> SendAsync(TimeProvider? time = null) =>
        CreateSender(time).SendAsync(Notification, CancellationToken.None);

    /// <summary>Answers the token endpoint with <paramref name="tokenAnswer"/> and MSAL's instance discovery as Entra ID does.</summary>
    public void RespondToTokenRequests(Func<HttpResponseMessage> tokenAnswer) =>
        Token.Respond = (request, _) => Task.FromResult(EntraId(request, tokenAnswer()));

    public static HttpResponseMessage TokenResponse() => HttpStub.Json(HttpStatusCode.OK, $$"""
        {"token_type":"Bearer","expires_in":3599,"ext_expires_in":3599,"access_token":"{{AccessToken}}"}
        """);

    public static HttpResponseMessage Accepted()
    {
        var response = new HttpResponseMessage(HttpStatusCode.Accepted);
        response.Headers.Add("request-id", GraphRequestId);
        return response;
    }

    public static HttpResponseMessage GraphError(HttpStatusCode status, string code, string message)
    {
        var innerError = new Dictionary<string, string>
        {
            ["date"] = "2026-07-01T21:30:01",
            ["request-id"] = GraphRequestId,
            ["client-request-id"] = GraphRequestId,
        };
        return HttpStub.Json(status, JsonSerializer.Serialize(new { error = new { code, message, innerError } }));
    }

    private static HttpResponseMessage EntraId(HttpRequestMessage request, HttpResponseMessage tokenAnswer)
    {
        if (request.RequestUri!.AbsolutePath.EndsWith("/oauth2/v2.0/token", StringComparison.Ordinal))
        {
            return tokenAnswer;
        }

        return HttpStub.Json(HttpStatusCode.OK, $$"""
            {"tenant_discovery_endpoint":"https://login.microsoftonline.com/{{TenantId}}/v2.0/.well-known/openid-configuration","api-version":"1.1","metadata":[{"preferred_network":"login.microsoftonline.com","preferred_cache":"login.windows.net","aliases":["login.microsoftonline.com","login.windows.net","login.microsoft.com","sts.windows.net"]}]}
            """);
    }

    private static ContactRequest CreateRequest()
    {
        var submission = new ContactSubmission(
            "Zelda <Quixote> & co", "zelda.quixote@example.com", "+32 470 99 88 77",
            "Geheim bericht met <b>vet</b>\nTweede regel", "nl-BE", "/contact");
        var (result, request) = ContactRequest.Create(submission, CreatedAt);
        return result.IsSuccessful ? request : throw new InvalidOperationException(result.ToString());
    }
}
