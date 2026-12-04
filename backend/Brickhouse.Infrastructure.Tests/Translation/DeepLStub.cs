using System.Net;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;

namespace Brickhouse.Infrastructure.Tests.Translation;

/// <summary>
/// Stands in for the DeepL API: records each request and answers with what <see cref="Respond"/>
/// makes of it. By default it "translates" by running <see cref="Translate"/> over every text.
/// </summary>
internal sealed partial class DeepLStub : HttpMessageHandler
{
    public List<RecordedRequest> Requests { get; } = [];

    public Func<string, string> Translate { get; set; } = text => text;

    public Func<JsonObject, HttpResponseMessage>? Respond { get; set; }

    public RecordedRequest Single => Requests.Single();

    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        var body = JsonNode.Parse(await request.Content!.ReadAsStringAsync(cancellationToken))!.AsObject();
        Requests.Add(new RecordedRequest(
            request.Method, request.RequestUri!, request.Headers.Authorization?.ToString(),
            request.Content.Headers.ContentType?.MediaType, body));

        return Respond?.Invoke(body) ?? TranslateTexts(body);
    }

    /// <summary>Applies <paramref name="translate"/> only outside <c>&lt;x&gt;</c> elements, as DeepL does.</summary>
    public static Func<string, string> OutsideIgnoreTags(Func<string, string> translate) =>
        xml => string.Concat(IgnoredElement().Split(xml)
            .Select(part => part.StartsWith("<x>", StringComparison.Ordinal) ? part : translate(part)));

    public static HttpResponseMessage Json(HttpStatusCode status, object body) =>
        new(status) { Content = new StringContent(JsonSerializer.Serialize(body), Encoding.UTF8, "application/json") };

    [GeneratedRegex("(<x>.*?</x>)", RegexOptions.Singleline)]
    private static partial Regex IgnoredElement();

    private HttpResponseMessage TranslateTexts(JsonObject body)
    {
        var translations = body["text"]!.AsArray()
            .Select(text => new { detected_source_language = "NL", text = Translate(text!.GetValue<string>()) });
        return Json(HttpStatusCode.OK, new { translations });
    }
}

internal sealed record RecordedRequest(
    HttpMethod Method, Uri Uri, string? Authorization, string? ContentType, JsonObject Body)
{
    public IReadOnlyList<string> Texts => Body["text"]!.AsArray().Select(text => text!.GetValue<string>()).ToList();
}
