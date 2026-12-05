using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Text.RegularExpressions;
using Azure.Core;
using Azure.Identity;
using Brickhouse.Domain.Contact;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Brickhouse.Infrastructure.Contact;

/// <summary>
/// Emails a rendered contact e-mail (a notification or an automatic reply) through Microsoft Graph: an
/// app-only token for the configured app registration, then
/// <c>POST {GraphBaseUrl}/v1.0/users/{SenderMailbox}/sendMail</c>. A 202 means Graph accepted the
/// message, not that it was delivered: bounces arrive in the sender mailbox.
/// </summary>
/// <remarks>
/// Sign-in errors with an AADSTS code and 4xx answers (bad credentials, missing permission, unknown
/// mailbox) are permanent: only a configuration change fixes them. Throttling, server errors, timeouts
/// and network errors are transient, honouring <c>Retry-After</c>. Logs carry Graph's error code,
/// message, request id and date, or the AADSTS code, with a hint; never the subject or the visitor's details.
/// </remarks>
public sealed partial class GraphContactEmailSender(
    IHttpClientFactory httpClientFactory,
    GraphCredentialFactory credentialFactory,
    IOptions<ContactRequestsOptions> options,
    TimeProvider time,
    ILogger<GraphContactEmailSender> logger) : IContactEmailSender
{
    public const string HttpClientName = "contact-notifications-graph";

    private const string BearerScheme = "Bearer";
    private const string JsonMediaType = "application/json";
    private const string RequestIdHeader = "request-id";
    private const string Unknown = "unknown";
    private const string NoAadstsCode = "no AADSTS code";

    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull,
    };

    private readonly GraphMailOptions _options = options.Value.Graph;
    private readonly Lazy<TokenCredential> _credential = new(() => credentialFactory.Create(options.Value.Graph));

    private string GraphRoot => _options.GraphBaseUrl.TrimEnd('/');

    public async Task<ContactDeliveryResult> SendAsync(ContactEmail email, CancellationToken cancellationToken)
    {
        var configurationError = ConfigurationError();
        if (configurationError is not null)
        {
            return ContactDeliveryResult.Permanent(null, configurationError, TimeSpan.Zero);
        }

        var started = time.GetTimestamp();
        using var timeout = new CancellationTokenSource(_options.Timeout, time);
        using var linked = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken, timeout.Token);
        try
        {
            return await DeliverAsync(email, started, linked.Token);
        }
        catch (AuthenticationFailedException exception)
        {
            return SignInFailed(email, exception, time.GetElapsedTime(started));
        }
        catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
        {
            return ContactDeliveryResult.Transient(
                null, $"Microsoft did not answer within {_options.TimeoutSeconds} s.", time.GetElapsedTime(started));
        }
        catch (HttpRequestException exception)
        {
            return ContactDeliveryResult.Transient(
                null, $"Could not reach Microsoft ({exception.HttpRequestError}): {exception.Message}", time.GetElapsedTime(started));
        }
    }

    /// <summary>Why nothing can be sent with these settings, or null. Names settings, never their values.</summary>
    private string? ConfigurationError()
    {
        var missing = _options.MissingSettings();
        if (missing.Count > 0)
        {
            return $"Microsoft Graph is not configured: {string.Join(", ", missing)} missing in {ContactRequestsOptions.SectionName}:Graph.";
        }

        try
        {
            _ = _credential.Value;
            return null;
        }
        catch (ArgumentException exception)
        {
            return $"The {ContactRequestsOptions.SectionName}:Graph settings are invalid: {exception.Message}";
        }
    }

    private async Task<ContactDeliveryResult> DeliverAsync(
        ContactEmail email, long started, CancellationToken cancellationToken)
    {
        var token = await _credential.Value.GetTokenAsync(new TokenRequestContext([$"{GraphRoot}/.default"]), cancellationToken);
        using var message = CreateMessage(email, token.Token);
        using var client = httpClientFactory.CreateClient(HttpClientName);
        using var response = await client.SendAsync(message, cancellationToken);
        if (response.IsSuccessStatusCode)
        {
            return ContactDeliveryResult.Success(
                (int)response.StatusCode,
                $"Accepted by Microsoft Graph (request-id {RequestIdOf(response)}).",
                time.GetElapsedTime(started));
        }

        var error = GraphError.Parse(await response.Content.ReadAsStringAsync(cancellationToken));
        return Refused(email, response, error, time.GetElapsedTime(started));
    }

    private HttpRequestMessage CreateMessage(ContactEmail email, string accessToken)
    {
        var mailbox = Uri.EscapeDataString(_options.SenderMailbox.Trim());
        var body = JsonSerializer.Serialize(GraphMailMessage.Create(email, _options), JsonOptions);
        var message = new HttpRequestMessage(HttpMethod.Post, $"{GraphRoot}/v1.0/users/{mailbox}/sendMail")
        {
            Content = new StringContent(body, Encoding.UTF8, JsonMediaType),
        };
        message.Headers.Authorization = new AuthenticationHeaderValue(BearerScheme, accessToken);
        return message;
    }

    private ContactDeliveryResult Refused(
        ContactEmail email, HttpResponseMessage response, GraphError error, TimeSpan duration)
    {
        var statusCode = (int)response.StatusCode;
        var redacted = error with { Message = email.Redact(error.Message) };
        logger.LogWarning(
            "Microsoft Graph refused the {ContactEmailKind} e-mail of contact request {ContactRequestId}: HTTP {StatusCode}, {GraphErrorCode}: {GraphErrorMessage} (request-id {GraphRequestId}, date {GraphDate}). {Hint}",
            email.Kind, email.RequestId, statusCode, redacted.Code, redacted.Message, redacted.RequestId, redacted.Date,
            GraphErrorHints.For(redacted.Code, statusCode));

        if (IsPermanent(statusCode))
        {
            return ContactDeliveryResult.Permanent(statusCode, redacted.Describe(), duration);
        }

        return ContactDeliveryResult.Transient(statusCode, redacted.Describe(), duration, RetryAfterOf(response));
    }

    private ContactDeliveryResult SignInFailed(ContactEmail email, AuthenticationFailedException exception, TimeSpan duration)
    {
        var text = MessagesOf(exception);
        var match = AadstsCode().Match(text);
        var code = match.Success ? match.Value : null;
        logger.LogWarning(
            "Signing in to Microsoft Entra ID failed for the {ContactEmailKind} e-mail of contact request {ContactRequestId} with {AadstsCode}: {Error} {Hint}",
            email.Kind, email.RequestId, code ?? NoAadstsCode, text, GraphErrorHints.For(code, null));

        // Entra ID answered with an error code: the tenant, app or secret is wrong. Without one the
        // token endpoint was not reached or failed itself.
        if (code is null)
        {
            return ContactDeliveryResult.Transient(null, text, duration);
        }

        return ContactDeliveryResult.Permanent(null, text, duration);
    }

    /// <summary>
    /// The messages of the exception and its inner exceptions on one line: Azure.Identity's own message
    /// is only a prefix, the AADSTS code and description are in MSAL's inner exception.
    /// </summary>
    private static string MessagesOf(Exception exception)
    {
        var messages = new List<string>();
        for (Exception? current = exception; current is not null; current = current.InnerException)
        {
            messages.Add(Whitespace().Replace(current.Message, " ").Trim());
        }

        return string.Join(" ", messages.Where(message => message.Length > 0));
    }

    /// <summary>A 4xx other than 408 and 429: the request or the setup is wrong, and retrying will not help.</summary>
    private static bool IsPermanent(int statusCode) =>
        statusCode is >= 400 and < 500 and not (408 or 429);

    private TimeSpan? RetryAfterOf(HttpResponseMessage response)
    {
        var retryAfter = response.Headers.RetryAfter;
        if (retryAfter?.Delta is { } delta)
        {
            return delta;
        }

        if (retryAfter?.Date is { } date)
        {
            var wait = date - time.GetUtcNow();
            return wait > TimeSpan.Zero ? wait : TimeSpan.Zero;
        }

        return null;
    }

    private static string RequestIdOf(HttpResponseMessage response)
    {
        if (!response.Headers.TryGetValues(RequestIdHeader, out var values))
        {
            return Unknown;
        }

        return values.FirstOrDefault() ?? Unknown;
    }

    [GeneratedRegex(@"AADSTS\d+")]
    private static partial Regex AadstsCode();

    [GeneratedRegex(@"\s+")]
    private static partial Regex Whitespace();
}
