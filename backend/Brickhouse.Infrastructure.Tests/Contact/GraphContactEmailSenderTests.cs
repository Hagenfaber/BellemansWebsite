using System.Net;
using System.Text.Json.Nodes;
using AwesomeAssertions;
using Brickhouse.Domain.Contact;
using Microsoft.Extensions.Logging;

namespace Brickhouse.Infrastructure.Tests.Contact;

public class GraphContactEmailSenderTests
{
    private readonly GraphSenderHarness _harness = new();

    [Fact]
    public async Task SendAsync_Accepted_SucceedsWithGraphsRequestId()
    {
        var result = await _harness.SendAsync();

        result.IsSuccess.Should().BeTrue();
        result.StatusCode.Should().Be(202);
        result.ResponseText.Should().Contain(GraphSenderHarness.GraphRequestId);
        AssertNoPersonalDataLogged();
    }

    [Fact]
    public async Task SendAsync_PostsSendMailAsTheSenderMailboxWithTheToken()
    {
        await _harness.SendAsync();

        var request = _harness.Graph.Requests.Should().ContainSingle().Subject;
        request.Method.Should().Be(HttpMethod.Post);
        request.Uri.Should().Be(new Uri("https://graph.microsoft.com/v1.0/users/website%40example.org/sendMail"));
        request.Authorization.Should().Be($"Bearer {GraphSenderHarness.AccessToken}");
    }

    [Fact]
    public async Task SendAsync_AsksForAnAppOnlyGraphToken()
    {
        await _harness.SendAsync();

        var token = _harness.Token.Requests.Should().ContainSingle(request => request.Uri.AbsolutePath.EndsWith("/oauth2/v2.0/token")).Subject;
        token.Uri.Should().Be(new Uri($"https://login.microsoftonline.com/{GraphSenderHarness.TenantId}/oauth2/v2.0/token"));
        token.Body.Should().Contain("grant_type=client_credentials")
            .And.Contain("scope=https%3A%2F%2Fgraph.microsoft.com%2F.default")
            .And.Contain($"client_id={_harness.Options.ClientId}")
            .And.Contain("client_secret=test-client-secret");
    }

    [Fact]
    public async Task SendAsync_MessageGoesToTheRecipientsWithReplyToTheVisitor()
    {
        await _harness.SendAsync();

        var body = JsonNode.Parse(_harness.Graph.Requests.Single().Body!)!;
        body["saveToSentItems"]!.GetValue<bool>().Should().BeTrue();
        var message = body["message"]!;
        message["subject"]!.GetValue<string>().Should().Be("Nieuw contactbericht van Zelda <Quixote> & co");
        Addresses(message["toRecipients"]!).Should().Equal("office@example.org", "owner@example.org");
        Addresses(message["replyTo"]!).Should().Equal("zelda.quixote@example.com");
        message["replyTo"]![0]!["emailAddress"]!["name"]!.GetValue<string>().Should().Be("Zelda <Quixote> & co");
        message["from"].Should().BeNull();
    }

    [Fact]
    public async Task SendAsync_HtmlBodyEncodesEveryVisitorValueAndShowsBrusselsTime()
    {
        await _harness.SendAsync();

        var body = JsonNode.Parse(_harness.Graph.Requests.Single().Body!)!["message"]!["body"]!;
        body["contentType"]!.GetValue<string>().Should().Be("HTML");
        var html = body["content"]!.GetValue<string>();
        html.Should().Contain("<strong>Naam:</strong> Zelda &lt;Quixote&gt; &amp; co")
            .And.Contain("<strong>E-mail:</strong> zelda.quixote@example.com")
            .And.Contain("<strong>Telefoon:</strong> +32 470 99 88 77")
            .And.Contain("<strong>Pagina:</strong> /contact")
            .And.Contain("<strong>Taal:</strong> nl-BE")
            .And.Contain("<strong>Tijdstip:</strong> 01/07/2026 23:30")
            .And.Contain("Geheim bericht met &lt;b&gt;vet&lt;/b&gt;<br>Tweede regel")
            .And.NotContain("<b>vet</b>")
            .And.NotContain("<Quixote>");
    }

    [Fact]
    public async Task SendAsync_NoPhone_LeavesItEmpty()
    {
        var harness = new GraphSenderHarness();
        var (_, request) = ContactRequest.Create(
            new ContactSubmission("Zelda", "zelda.quixote@example.com", null, "Hallo", "nl", "/"), GraphSenderHarness.CreatedAt);

        await harness.CreateSender().SendAsync(GraphSenderHarness.EmailOf(request, ContactEmailKind.Notification), CancellationToken.None);

        var html = JsonNode.Parse(harness.Graph.Requests.Single().Body!)!["message"]!["body"]!["content"]!.GetValue<string>();
        html.Should().Contain("<strong>Telefoon:</strong> </p>");
    }

    [Fact]
    public async Task SendAsync_AutoReply_GoesToTheVisitorWithoutReplyTo()
    {
        await _harness.CreateSender().SendAsync(_harness.AutoReply, CancellationToken.None);

        var body = JsonNode.Parse(_harness.Graph.Requests.Single().Body!)!;
        body["saveToSentItems"]!.GetValue<bool>().Should().BeTrue();
        var message = body["message"]!;
        message["subject"]!.GetValue<string>().Should().Be("Bedankt, Zelda <Quixote> & co");
        Addresses(message["toRecipients"]!).Should().Equal("zelda.quixote@example.com");
        message["toRecipients"]![0]!["emailAddress"]!["name"]!.GetValue<string>().Should().Be("Zelda <Quixote> & co");
        message["replyTo"].Should().BeNull();
        message["attachments"].Should().BeNull();
        message["body"]!["content"]!.GetValue<string>().Should().Be("<p>Hey Zelda &lt;Quixote&gt; &amp; co</p>");
    }

    [Fact]
    public async Task SendAsync_TestEmail_GoesToTheRecipientsWithoutReplyTo()
    {
        var email = ContactEmail.Test(ContactEmailKind.AutoReply, new("Test", "<p>Test</p>"), []);

        await _harness.CreateSender().SendAsync(email, CancellationToken.None);

        var message = JsonNode.Parse(_harness.Graph.Requests.Single().Body!)!["message"]!;
        Addresses(message["toRecipients"]!).Should().Equal("office@example.org", "owner@example.org");
        message["replyTo"].Should().BeNull();
    }

    [Fact]
    public async Task SendAsync_InlineDataImage_IsSentAsAnInlineAttachment()
    {
        var png = Convert.ToBase64String([0x89, 0x50, 0x4E, 0x47, 1, 2, 3]);
        var email = _harness.AutoReply with { Html = $"""<p><img style="height: 32px" src="data:image/png;base64,{png}"></p>""" };

        await _harness.CreateSender().SendAsync(email, CancellationToken.None);

        var message = JsonNode.Parse(_harness.Graph.Requests.Single().Body!)!["message"]!;
        message["body"]!["content"]!.GetValue<string>().Should().Be("""<p><img style="height: 32px" src="cid:image1@contact-email"></p>""");
        var attachment = message["attachments"]!.AsArray().Should().ContainSingle().Subject!;
        attachment["@odata.type"]!.GetValue<string>().Should().Be("#microsoft.graph.fileAttachment");
        attachment["name"]!.GetValue<string>().Should().Be("image1.png");
        attachment["contentType"]!.GetValue<string>().Should().Be("image/png");
        attachment["contentBytes"]!.GetValue<string>().Should().Be(png);
        attachment["contentId"]!.GetValue<string>().Should().Be("image1@contact-email");
        attachment["isInline"]!.GetValue<bool>().Should().BeTrue();
    }

    [Fact]
    public async Task SendAsync_Refused_NeverLogsTheSubject()
    {
        RespondGraph(GraphSenderHarness.GraphError(HttpStatusCode.BadRequest, "ErrorInvalidRecipients", "Invalid."));

        await _harness.CreateSender().SendAsync(_harness.AutoReply with { Subject = "Onderwerp-XYZ" }, CancellationToken.None);

        var entry = _harness.Logger.Entries.Single(log => log.Level == LogLevel.Warning);
        entry.Everything.Should().NotContain("Onderwerp-XYZ");
        entry.Values["ContactEmailKind"].Should().Be(ContactEmailKind.AutoReply);
    }

    [Fact]
    public async Task SendAsync_TwoSends_SignInOnce()
    {
        var sender = _harness.CreateSender();

        await sender.SendAsync(_harness.Notification, CancellationToken.None);
        await sender.SendAsync(_harness.Notification, CancellationToken.None);

        _harness.Graph.Requests.Should().HaveCount(2);
        _harness.Token.Requests.Count(request => request.Uri.AbsolutePath.EndsWith("/token")).Should().Be(1);
    }

    [Fact]
    public async Task SendAsync_InvalidClientSecret_IsPermanentAndLogsTheAadstsCode()
    {
        _harness.RespondToTokenRequests(() => HttpStub.Json(HttpStatusCode.Unauthorized, """
            {"error":"invalid_client","error_description":"AADSTS7000215: Invalid client secret provided. Ensure the secret being sent in the request is the client secret value, not the client secret ID. Trace ID: t1 Correlation ID: c1 Timestamp: 2026-07-01 21:30:00Z","error_codes":[7000215],"trace_id":"t1","correlation_id":"c1"}
            """));

        var result = await _harness.SendAsync();

        result.ErrorKind.Should().Be(ContactDeliveryErrorKind.Permanent);
        result.StatusCode.Should().BeNull();
        result.ResponseText.Should().Contain("AADSTS7000215: Invalid client secret provided.");
        _harness.Graph.Requests.Should().BeEmpty();
        var entry = _harness.Logger.Entries.Should().ContainSingle(log => log.Level == LogLevel.Warning).Subject;
        entry.Values["AadstsCode"].Should().Be("AADSTS7000215");
        entry.Message.Should().Contain("not its Secret ID");
        AssertNoPersonalDataLogged();
    }

    [Fact]
    public async Task SendAsync_SignInErrorWithoutAadstsCode_IsTransient()
    {
        _harness.RespondToTokenRequests(() => HttpStub.Json(HttpStatusCode.BadRequest, """
            {"error":"temporarily_unavailable","error_description":"The server is temporarily unavailable."}
            """));

        var result = await _harness.SendAsync();

        result.ErrorKind.Should().Be(ContactDeliveryErrorKind.Transient);
        result.StatusCode.Should().BeNull();
        _harness.Logger.Entries.Single(log => log.Level == LogLevel.Warning).Values["AadstsCode"].Should().Be("no AADSTS code");
    }

    [Fact]
    public async Task SendAsync_TokenEndpointUnreachable_IsTransient()
    {
        _harness.Options.TimeoutSeconds = 1;
        _harness.Token.Respond = (_, _) => throw new HttpRequestException(HttpRequestError.NameResolutionError, "No such host");

        var result = await _harness.SendAsync();

        result.ErrorKind.Should().Be(ContactDeliveryErrorKind.Transient);
        result.StatusCode.Should().BeNull();
        _harness.Graph.Requests.Should().BeEmpty();
    }

    [Fact]
    public async Task SendAsync_BadRequest_IsPermanentWithGraphsErrorAndRedacted()
    {
        RespondGraph(GraphSenderHarness.GraphError(
            HttpStatusCode.BadRequest, "ErrorInvalidRecipients", "Recipient zelda.quixote@example.com is not valid."));

        var result = await _harness.SendAsync();

        result.ErrorKind.Should().Be(ContactDeliveryErrorKind.Permanent);
        result.StatusCode.Should().Be(400);
        result.ResponseText.Should().Be(
            $"ErrorInvalidRecipients: Recipient [redacted] is not valid. (request-id {GraphSenderHarness.GraphRequestId}, date 2026-07-01T21:30:01)");
        var entry = _harness.Logger.Entries.Single(log => log.Level == LogLevel.Warning);
        entry.Values["GraphErrorCode"].Should().Be("ErrorInvalidRecipients");
        entry.Values["GraphRequestId"].Should().Be(GraphSenderHarness.GraphRequestId);
        entry.Values["GraphDate"].Should().Be("2026-07-01T21:30:01");
        AssertNoPersonalDataLogged();
    }

    [Fact]
    public async Task SendAsync_AccessDenied_IsPermanentWithTheCacheDelayHint()
    {
        RespondGraph(GraphSenderHarness.GraphError(
            HttpStatusCode.Forbidden, "ErrorAccessDenied", "Access is denied. Check credentials and try again."));

        var result = await _harness.SendAsync();

        result.ErrorKind.Should().Be(ContactDeliveryErrorKind.Permanent);
        result.StatusCode.Should().Be(403);
        var entry = _harness.Logger.Entries.Single(log => log.Level == LogLevel.Warning);
        entry.Values["Hint"].Should().BeOfType<string>().Which.Should().Contain("30 minutes to 2 hours");
        AssertNoPersonalDataLogged();
    }

    [Fact]
    public async Task SendAsync_MailboxNotFound_IsPermanent()
    {
        RespondGraph(GraphSenderHarness.GraphError(HttpStatusCode.NotFound, "ErrorInvalidUser", "The requested user is invalid."));

        var result = await _harness.SendAsync();

        result.ErrorKind.Should().Be(ContactDeliveryErrorKind.Permanent);
        result.StatusCode.Should().Be(404);
        _harness.Logger.Entries.Single().Message.Should().Contain("SenderMailbox is not a mailbox");
    }

    [Fact]
    public async Task SendAsync_Throttled_IsTransientAndHonoursRetryAfter()
    {
        var response = GraphSenderHarness.GraphError(HttpStatusCode.TooManyRequests, "ApplicationThrottled", "Too many requests.");
        response.Headers.Add("Retry-After", "120");
        RespondGraph(response);

        var result = await _harness.SendAsync();

        result.ErrorKind.Should().Be(ContactDeliveryErrorKind.Transient);
        result.StatusCode.Should().Be(429);
        result.RetryAfter.Should().Be(TimeSpan.FromSeconds(120));
    }

    [Fact]
    public async Task SendAsync_ServiceUnavailableWithRetryAfterDate_IsTransientUntilThatDate()
    {
        var now = new DateTimeOffset(GraphSenderHarness.CreatedAt);
        var response = GraphSenderHarness.GraphError(HttpStatusCode.ServiceUnavailable, "ServiceNotAvailable", "Try later.");
        response.Headers.RetryAfter = new System.Net.Http.Headers.RetryConditionHeaderValue(now.AddSeconds(90));
        RespondGraph(response);

        var result = await _harness.SendAsync(new FixedClock(now));

        result.ErrorKind.Should().Be(ContactDeliveryErrorKind.Transient);
        result.StatusCode.Should().Be(503);
        result.RetryAfter.Should().Be(TimeSpan.FromSeconds(90));
    }

    [Fact]
    public async Task SendAsync_ServerError_IsTransientWithoutRetryAfter()
    {
        RespondGraph(HttpStub.Json(HttpStatusCode.InternalServerError, "not json"));

        var result = await _harness.SendAsync();

        result.ErrorKind.Should().Be(ContactDeliveryErrorKind.Transient);
        result.RetryAfter.Should().BeNull();
        result.ResponseText.Should().Be("not json");
    }

    [Fact]
    public async Task SendAsync_EmptyErrorBody_SaysGraphSentNoDetails()
    {
        RespondGraph(new HttpResponseMessage(HttpStatusCode.Unauthorized));

        var result = await _harness.SendAsync();

        result.ErrorKind.Should().Be(ContactDeliveryErrorKind.Permanent);
        result.ResponseText.Should().Be("Microsoft Graph sent no error details.");
    }

    [Fact]
    public async Task SendAsync_NoAnswerInTime_IsTransientWithoutStatus()
    {
        _harness.Options.TimeoutSeconds = 1;
        _harness.Graph.Respond = async (_, cancellationToken) =>
        {
            await Task.Delay(Timeout.Infinite, cancellationToken);
            return GraphSenderHarness.Accepted();
        };

        var result = await _harness.SendAsync();

        result.ErrorKind.Should().Be(ContactDeliveryErrorKind.Transient);
        result.StatusCode.Should().BeNull();
        result.ResponseText.Should().Be("Microsoft did not answer within 1 s.");
        result.Duration.Should().BeGreaterThanOrEqualTo(TimeSpan.FromSeconds(0.9));
    }

    [Fact]
    public async Task SendAsync_NetworkError_IsTransientWithoutStatus()
    {
        _harness.Graph.Respond = (_, _) => throw new HttpRequestException(HttpRequestError.ConnectionError, "Connection refused");

        var result = await _harness.SendAsync();

        result.ErrorKind.Should().Be(ContactDeliveryErrorKind.Transient);
        result.StatusCode.Should().BeNull();
        result.ResponseText.Should().Be("Could not reach Microsoft (ConnectionError): Connection refused");
    }

    [Fact]
    public async Task SendAsync_CallerCancels_Throws()
    {
        using var cancellation = new CancellationTokenSource();
        _harness.Graph.Respond = async (_, cancellationToken) =>
        {
            await cancellation.CancelAsync();
            await Task.Delay(Timeout.Infinite, cancellationToken);
            return GraphSenderHarness.Accepted();
        };

        var act = () => _harness.CreateSender().SendAsync(_harness.Notification, cancellation.Token);

        await act.Should().ThrowAsync<OperationCanceledException>();
    }

    [Fact]
    public async Task SendAsync_MissingSettings_IsPermanentWithoutAnyRequest()
    {
        _harness.Options.ClientSecret = " ";
        _harness.Options.Recipients = [];

        var result = await _harness.SendAsync();

        result.ErrorKind.Should().Be(ContactDeliveryErrorKind.Permanent);
        result.ResponseText.Should().Be("Microsoft Graph is not configured: ClientSecret, Recipients missing in ContactRequests:Graph.");
        _harness.Token.Requests.Should().BeEmpty();
        _harness.Graph.Requests.Should().BeEmpty();
    }

    [Fact]
    public async Task SendAsync_InvalidTenantId_IsPermanent()
    {
        _harness.Options.TenantId = "not a tenant!";

        var result = await _harness.SendAsync();

        result.ErrorKind.Should().Be(ContactDeliveryErrorKind.Permanent);
        result.ResponseText.Should().StartWith("The ContactRequests:Graph settings are invalid:");
        _harness.Token.Requests.Should().BeEmpty();
    }

    private void RespondGraph(HttpResponseMessage response) =>
        _harness.Graph.Respond = (_, _) => Task.FromResult(response);

    private void AssertNoPersonalDataLogged()
    {
        foreach (var entry in _harness.Logger.Entries)
        {
            foreach (var value in GraphSenderHarness.PersonalValues)
            {
                entry.Everything.Should().NotContainEquivalentOf(value);
            }
        }
    }

    private static IEnumerable<string> Addresses(JsonNode recipients) =>
        recipients.AsArray().Select(recipient => recipient!["emailAddress"]!["address"]!.GetValue<string>());
}

/// <summary>A clock that stands still at <paramref name="now"/>; timers and timestamps stay real.</summary>
internal sealed class FixedClock(DateTimeOffset now) : TimeProvider
{
    public override DateTimeOffset GetUtcNow() => now;
}
