using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;
using Brickhouse.Admin.Api.Tests.Infrastructure;
using Brickhouse.Domain.Translation;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Moq;

namespace Brickhouse.Admin.Api.Tests.Tools;

/// <summary>A host whose machine translator is a fake that answers in upper case, or fails on demand.</summary>
public sealed class TranslatingAdminApiFixture : AdminApiFixture
{
    public Mock<IMachineTranslator> Translator { get; } = new();

    protected override void ConfigureServices(IServiceCollection services)
    {
        Translator.SetupGet(translator => translator.IsConfigured).Returns(true);
        Translator.Setup(translator => translator.TranslateAsync(It.IsAny<MachineTranslationRequest>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((MachineTranslationRequest request, CancellationToken _) =>
                request.Texts.Contains("fail")
                    ? throw new HttpRequestException("DeepL failed", null, HttpStatusCode.ServiceUnavailable)
                    : [.. request.Texts.Select(text => text.ToUpperInvariant())]);
        services.Replace(ServiceDescriptor.Singleton(Translator.Object));
    }
}

public class MachineTranslationEndpointTests(TranslatingAdminApiFixture fixture) : IClassFixture<TranslatingAdminApiFixture>
{
    private HttpClient Editor => fixture.CreateClient(TestUser.Editor);

    [Fact]
    public async Task Texts_are_translated_in_order()
    {
        var features = await (await Editor.GetAsync("/api/features")).ReadJsonAsync();
        var response = await Editor.PostAsJsonAsync("/api/translations", new { sourceLanguage = "nl", targetLanguage = "en", format = "markdown", texts = new[] { "een", "**twee**" } });

        features.GetProperty("machineTranslation").GetBoolean().Should().BeTrue();
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        (await response.ReadJsonAsync()).GetProperty("texts").EnumerateArray().Select(text => text.GetString()).Should().Equal("EEN", "**TWEE**");
        fixture.Translator.Verify(translator => translator.TranslateAsync(
            It.Is<MachineTranslationRequest>(request => request.Format == TextFormat.Markdown && request.TargetLanguage == "en"), It.IsAny<CancellationToken>()));
    }

    [Theory]
    [InlineData("nl", "nl", 1, "Translation.LanguageInvalid")]
    [InlineData("nl", "EN", 1, "Translation.LanguageInvalid")]
    [InlineData("nl", "en", 51, "Translation.TooManyTexts")]
    public async Task Invalid_requests_are_validation_problems(string source, string target, int count, string key)
    {
        var response = await Editor.PostAsJsonAsync("/api/translations", new { sourceLanguage = source, targetLanguage = target, texts = Enumerable.Repeat("x", count) });

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await response.ReadJsonAsync()).ValidationKeys().Should().Equal(key);
    }

    [Fact]
    public async Task A_DeepL_failure_is_a_502()
    {
        var response = await Editor.PostAsJsonAsync("/api/translations", new { sourceLanguage = "nl", targetLanguage = "en", texts = new[] { "fail" } });

        response.StatusCode.Should().Be(HttpStatusCode.BadGateway);
        (await response.ReadJsonAsync()).ValidationKeys().Should().Equal("Translation.Failed");
    }
}
