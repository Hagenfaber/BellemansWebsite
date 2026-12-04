using System.Net;
using AwesomeAssertions;
using Brickhouse.Domain.Translation;
using Brickhouse.Infrastructure.Translation;
using Microsoft.Extensions.Options;

namespace Brickhouse.Infrastructure.Tests.Translation;

public sealed class DeepLTranslatorTests : IDisposable
{
    private const string ApiKey = "0123abcd-0000-0000-0000-000000000000:fx";

    private readonly DeepLStub _deepL = new();
    private readonly HttpClient _httpClient;

    public DeepLTranslatorTests()
    {
        _httpClient = new HttpClient(_deepL);
    }

    [Theory]
    [InlineData("", false)]
    [InlineData("   ", false)]
    [InlineData(ApiKey, true)]
    public void IsConfigured_FollowsTheApiKey(string apiKey, bool expected)
    {
        Translator(apiKey).IsConfigured.Should().Be(expected);
    }

    [Fact]
    public async Task TranslateAsync_NotConfigured_ThrowsWithoutCallingDeepL()
    {
        var act = () => Translator(string.Empty).TranslateAsync(Request(TextFormat.Text, "Hallo"), CancellationToken.None);

        await act.Should().ThrowAsync<InvalidOperationException>().WithMessage("*Translation:DeepL:ApiKey*");
        _deepL.Requests.Should().BeEmpty();
    }

    [Fact]
    public async Task TranslateAsync_NoTexts_ReturnsNothingWithoutCallingDeepL()
    {
        var translations = await Translator().TranslateAsync(Request(TextFormat.Text), CancellationToken.None);

        translations.Should().BeEmpty();
        _deepL.Requests.Should().BeEmpty();
    }

    [Fact]
    public async Task TranslateAsync_PostsToTheTranslateEndpointWithTheAuthKey()
    {
        await Translator(baseUrl: "https://api.deepl.com/").TranslateAsync(Request(TextFormat.Text, "Hallo"), CancellationToken.None);

        _deepL.Single.Method.Should().Be(HttpMethod.Post);
        _deepL.Single.Uri.Should().Be(new Uri("https://api.deepl.com/v2/translate"));
        _deepL.Single.Authorization.Should().Be($"DeepL-Auth-Key {ApiKey}");
        _deepL.Single.ContentType.Should().Be("application/json");
    }

    [Fact]
    public async Task TranslateAsync_DefaultBaseUrl_IsTheFreeApi()
    {
        await Translator().TranslateAsync(Request(TextFormat.Text, "Hallo"), CancellationToken.None);

        _deepL.Single.Uri.Should().Be(new Uri("https://api-free.deepl.com/v2/translate"));
    }

    [Fact]
    public async Task TranslateAsync_PlainText_SendsTheTextsAsTheyAreWithFormattingPreserved()
    {
        await Translator().TranslateAsync(Request(TextFormat.Text, "Hallo <wereld>", "Tot ziens"), CancellationToken.None);

        var body = _deepL.Single.Body;
        _deepL.Single.Texts.Should().Equal("Hallo <wereld>", "Tot ziens");
        body["preserve_formatting"]!.GetValue<bool>().Should().BeTrue();
        body.ContainsKey("tag_handling").Should().BeFalse();
        body.ContainsKey("ignore_tags").Should().BeFalse();
        body.ContainsKey("split_sentences").Should().BeFalse();
    }

    [Theory]
    [InlineData("nl", "en", "NL", "EN-GB")]
    [InlineData("nl-BE", "pt", "NL", "PT-PT")]
    [InlineData("en", "nl-BE", "EN", "NL")]
    [InlineData("nl", "fr", "NL", "FR")]
    [InlineData("fr-BE", "de", "FR", "DE")]
    public async Task TranslateAsync_MapsSiteLanguagesToDeepLCodes(string source, string target, string sourceLang, string targetLang)
    {
        var request = new MachineTranslationRequest(source, target, TextFormat.Text, ["Hallo"]);

        await Translator().TranslateAsync(request, CancellationToken.None);

        _deepL.Single.Body["source_lang"]!.GetValue<string>().Should().Be(sourceLang);
        _deepL.Single.Body["target_lang"]!.GetValue<string>().Should().Be(targetLang);
    }

    [Fact]
    public async Task TranslateAsync_ReturnsTheTranslationsInOrder()
    {
        _deepL.Translate = text => text.ToUpperInvariant();

        var translations = await Translator().TranslateAsync(Request(TextFormat.Text, "een", "twee", "drie"), CancellationToken.None);

        translations.Should().Equal("EEN", "TWEE", "DRIE");
    }

    [Fact]
    public async Task TranslateAsync_Markdown_SendsXmlWithTheSyntaxInIgnoreTags()
    {
        await Translator().TranslateAsync(Request(TextFormat.Markdown, "# Welkom\n\nLees `de code` & [meer](https://x.be/a)."), CancellationToken.None);

        var body = _deepL.Single.Body;
        body["tag_handling"]!.GetValue<string>().Should().Be("xml");
        body["ignore_tags"]!.AsArray().Select(tag => tag!.GetValue<string>()).Should().Equal("x");
        body["split_sentences"]!.GetValue<string>().Should().Be("1");
        body["preserve_formatting"]!.GetValue<bool>().Should().BeTrue();
        _deepL.Single.Texts.Should().Equal(
            "<x># </x>Welkom\n\nLees <x>`de code`</x> &amp; [meer<x>](https://x.be/a)</x>.");
    }

    [Fact]
    public async Task TranslateAsync_Markdown_RestoresTheSyntaxAroundTheTranslatedWords()
    {
        _deepL.Translate = DeepLStub.OutsideIgnoreTags(
            text => text.Replace("Welkom", "Welcome").Replace("Lees", "Read").Replace("meer", "more"));

        var translations = await Translator().TranslateAsync(
            Request(TextFormat.Markdown, "# Welkom\n\nLees `Lees` & [meer](https://x.be/meer)."), CancellationToken.None);

        translations.Should().Equal("# Welcome\n\nRead `Lees` & [more](https://x.be/meer).");
    }

    [Fact]
    public async Task TranslateAsync_DeepLRefuses_ThrowsHttpRequestExceptionWithItsStatusAndMessage()
    {
        _deepL.Respond = _ => DeepLStub.Json((HttpStatusCode)456, new { message = "Quota exceeded" });

        var act = () => Translator().TranslateAsync(Request(TextFormat.Text, "Hallo"), CancellationToken.None);

        var thrown = await act.Should().ThrowAsync<HttpRequestException>().WithMessage("*456*Quota exceeded*");
        thrown.Which.StatusCode.Should().Be((HttpStatusCode)456);
    }

    [Fact]
    public async Task TranslateAsync_DeepLAnswersFewerTranslations_ThrowsHttpRequestException()
    {
        _deepL.Respond = _ => DeepLStub.Json(HttpStatusCode.OK, new { translations = new[] { new { text = "Hello" } } });

        var act = () => Translator().TranslateAsync(Request(TextFormat.Text, "Hallo", "Dag"), CancellationToken.None);

        await act.Should().ThrowAsync<HttpRequestException>().WithMessage("DeepL returned 1 translations for 2 texts.");
    }

    [Fact]
    public async Task TranslateAsync_DeepLAnswersWithoutTranslations_ThrowsHttpRequestException()
    {
        _deepL.Respond = _ => DeepLStub.Json(HttpStatusCode.OK, new { });

        var act = () => Translator().TranslateAsync(Request(TextFormat.Text, "Hallo"), CancellationToken.None);

        await act.Should().ThrowAsync<HttpRequestException>().WithMessage("DeepL returned 0 translations for 1 texts.");
    }

    public void Dispose() => _httpClient.Dispose();

    private DeepLTranslator Translator(string apiKey = ApiKey, string? baseUrl = null)
    {
        var options = new DeepLOptions { ApiKey = apiKey };
        if (baseUrl is not null)
        {
            options.BaseUrl = baseUrl;
        }

        return new DeepLTranslator(_httpClient, Options.Create(options));
    }

    private static MachineTranslationRequest Request(TextFormat format, params string[] texts) =>
        new("nl", "en", format, texts);
}
