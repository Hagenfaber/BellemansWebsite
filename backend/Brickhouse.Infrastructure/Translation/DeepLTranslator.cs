using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using Brickhouse.Domain.Translation;
using Microsoft.Extensions.Options;

namespace Brickhouse.Infrastructure.Translation;

/// <summary>
/// <see cref="IMachineTranslator"/> on the DeepL REST API (<c>POST /v2/translate</c>). A refusal or an
/// unusable answer from DeepL is an <see cref="HttpRequestException"/> carrying DeepL's status code.
/// </summary>
public sealed class DeepLTranslator(HttpClient httpClient, IOptions<DeepLOptions> options) : IMachineTranslator
{
    private const string AuthenticationScheme = "DeepL-Auth-Key";
    private const string TranslatePath = "/v2/translate";
    private const string JsonMediaType = "application/json";

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower,
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull,
    };

    private readonly DeepLOptions _options = options.Value;

    public bool IsConfigured => !string.IsNullOrWhiteSpace(_options.ApiKey);

    public async Task<IReadOnlyList<string>> TranslateAsync(
        MachineTranslationRequest request, CancellationToken cancellationToken)
    {
        if (!IsConfigured)
        {
            throw new InvalidOperationException($"DeepL is not configured: {DeepLOptions.SectionName}:ApiKey is empty.");
        }

        if (request.Texts.Count == 0)
        {
            return [];
        }

        using var message = CreateMessage(DeepLTranslateBody.For(request));
        using var response = await httpClient.SendAsync(message, cancellationToken);
        var translations = await ReadTranslationsAsync(response, request.Texts.Count, cancellationToken);
        if (request.Format != TextFormat.Markdown)
        {
            return translations;
        }

        return translations.Select(DeepLMarkdown.Restore).ToList();
    }

    private HttpRequestMessage CreateMessage(DeepLTranslateBody body)
    {
        var message = new HttpRequestMessage(HttpMethod.Post, $"{_options.BaseUrl.TrimEnd('/')}{TranslatePath}")
        {
            Content = new StringContent(JsonSerializer.Serialize(body, JsonOptions), Encoding.UTF8, JsonMediaType),
        };
        message.Headers.Authorization = new AuthenticationHeaderValue(AuthenticationScheme, _options.ApiKey);
        return message;
    }

    private static async Task<IReadOnlyList<string>> ReadTranslationsAsync(
        HttpResponseMessage response, int expectedCount, CancellationToken cancellationToken)
    {
        if (!response.IsSuccessStatusCode)
        {
            var detail = await response.Content.ReadAsStringAsync(cancellationToken);
            throw new HttpRequestException(
                $"DeepL answered {(int)response.StatusCode} {response.ReasonPhrase}: {detail}", null, response.StatusCode);
        }

        var body = await response.Content.ReadFromJsonAsync<DeepLTranslateResponse>(JsonOptions, cancellationToken);
        var translations = body?.Translations ?? [];
        if (translations.Count != expectedCount)
        {
            throw new HttpRequestException(
                $"DeepL returned {translations.Count} translations for {expectedCount} texts.", null, response.StatusCode);
        }

        return translations.Select(translation => translation.Text).ToList();
    }
}
