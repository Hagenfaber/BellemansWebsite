using System.Net;
using System.Text;

namespace Brickhouse.Infrastructure.Tests.Contact;

/// <summary>
/// Stands in for an HTTP endpoint (the Entra ID token endpoint or Microsoft Graph): records every
/// request and answers with <see cref="Respond"/>. No request leaves the process.
/// </summary>
internal sealed class HttpStub(Func<HttpRequestMessage, CancellationToken, Task<HttpResponseMessage>> respond) : HttpMessageHandler
{
    public List<RecordedHttpRequest> Requests { get; } = [];

    public Func<HttpRequestMessage, CancellationToken, Task<HttpResponseMessage>> Respond { get; set; } = respond;

    public static HttpResponseMessage Json(HttpStatusCode status, string json) =>
        new(status) { Content = new StringContent(json, Encoding.UTF8, "application/json") };

    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        var body = request.Content is null ? null : await request.Content.ReadAsStringAsync(cancellationToken);
        Requests.Add(new RecordedHttpRequest(request.Method, request.RequestUri!, request.Headers.Authorization?.ToString(), body));
        return await Respond(request, cancellationToken);
    }
}

internal sealed record RecordedHttpRequest(HttpMethod Method, Uri Uri, string? Authorization, string? Body);

/// <summary>An <see cref="IHttpClientFactory"/> whose clients all go to one stub.</summary>
internal sealed class StubHttpClientFactory(HttpMessageHandler handler) : IHttpClientFactory
{
    public HttpClient CreateClient(string name) => new(handler, disposeHandler: false);
}
