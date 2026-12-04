using Amazon.Runtime;
using Amazon.S3;
using AwesomeAssertions;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Translation;
using Brickhouse.Infrastructure.Images;
using Brickhouse.Infrastructure.Storage;
using Brickhouse.Infrastructure.Translation;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace Brickhouse.Infrastructure.Tests;

public class InfrastructureInstallerTests
{
    private static readonly Dictionary<string, string?> CompleteSettings = new()
    {
        ["Media:Storage:ServiceUrl"] = "http://rustfs:9000",
        ["Media:Storage:Bucket"] = "media",
        ["Media:Storage:AccessKey"] = "access",
        ["Media:Storage:SecretKey"] = "secret-key",
        ["Media:Storage:Region"] = "eu-west-1",
        ["Media:Storage:EnsureBucket"] = "true",
        ["Translation:DeepL:ApiKey"] = "key:fx",
        ["Translation:DeepL:BaseUrl"] = "https://api.deepl.com",
    };

    [Fact]
    public void AddBrickhouseInfrastructure_ResolvesEveryPort()
    {
        using var services = Build(CompleteSettings);

        services.GetRequiredService<IMediaStorage>().Should().BeOfType<S3MediaStorage>();
        services.GetRequiredService<IImageProcessor>().Should().BeOfType<NetVipsImageProcessor>();
        services.GetRequiredService<IMachineTranslator>().Should().BeOfType<DeepLTranslator>();
        services.GetRequiredService<MediaBucketInitializer>().Should().NotBeNull();
    }

    [Fact]
    public void AddBrickhouseInfrastructure_SharesOneStorageAndOneImageProcessor()
    {
        using var services = Build(CompleteSettings);

        services.GetRequiredService<IMediaStorage>().Should().BeSameAs(services.GetRequiredService<IMediaStorage>());
        services.GetRequiredService<IImageProcessor>().Should().BeSameAs(services.GetRequiredService<IImageProcessor>());
        services.GetRequiredService<IAmazonS3>().Should().BeSameAs(services.GetRequiredService<IAmazonS3>());
    }

    [Fact]
    public void AddMediaStorage_BindsTheStorageSection()
    {
        using var services = Build(CompleteSettings);

        var options = services.GetRequiredService<IOptions<MediaStorageOptions>>().Value;
        options.ServiceUrl.Should().Be("http://rustfs:9000");
        options.Bucket.Should().Be("media");
        options.AccessKey.Should().Be("access");
        options.SecretKey.Should().Be("secret-key");
        options.Region.Should().Be("eu-west-1");
        options.EnsureBucket.Should().BeTrue();
    }

    [Fact]
    public void MediaStorageOptions_Defaults_AreTheDevelopmentBucketAndTheAwsDefaultRegion()
    {
        var options = new MediaStorageOptions();

        options.Bucket.Should().BeEmpty();
        options.Region.Should().Be("us-east-1");
        options.EnsureBucket.Should().BeFalse();
    }

    [Fact]
    public void AddMediaStorage_ConfiguresTheClientForAnS3CompatibleStore()
    {
        using var services = Build(CompleteSettings);

        var config = (AmazonS3Config)services.GetRequiredService<IAmazonS3>().Config;
        config.ServiceURL.Should().Be("http://rustfs:9000/");
        config.ForcePathStyle.Should().BeTrue();
        config.AuthenticationRegion.Should().Be("eu-west-1");
        config.RequestChecksumCalculation.Should().Be(RequestChecksumCalculation.WHEN_REQUIRED);
        config.ResponseChecksumValidation.Should().Be(ResponseChecksumValidation.WHEN_REQUIRED);
    }

    [Fact]
    public void AddBrickhouseInfrastructure_WithoutStorageSettings_FailsOnlyWhenStorageIsResolved()
    {
        using var services = Build(new Dictionary<string, string?>());

        services.GetRequiredService<IImageProcessor>().Should().NotBeNull();
        services.GetRequiredService<IMachineTranslator>().Should().NotBeNull();
        var act = () => services.GetRequiredService<IMediaStorage>();
        act.Should().Throw<OptionsValidationException>().WithMessage("*Media:Storage*");
    }

    [Fact]
    public void AddMachineTranslation_WithoutAnApiKey_IsNotConfigured()
    {
        using var services = Build(new Dictionary<string, string?>());

        services.GetRequiredService<IMachineTranslator>().IsConfigured.Should().BeFalse();
        services.GetRequiredService<IOptions<DeepLOptions>>().Value.BaseUrl.Should().Be("https://api-free.deepl.com");
    }

    [Fact]
    public void AddMachineTranslation_BindsTheDeepLSection()
    {
        using var services = Build(CompleteSettings);

        services.GetRequiredService<IMachineTranslator>().IsConfigured.Should().BeTrue();
        var options = services.GetRequiredService<IOptions<DeepLOptions>>().Value;
        options.ApiKey.Should().Be("key:fx");
        options.BaseUrl.Should().Be("https://api.deepl.com");
    }

    private static ServiceProvider Build(Dictionary<string, string?> settings)
    {
        var configuration = new ConfigurationBuilder().AddInMemoryCollection(settings).Build();
        return new ServiceCollection()
            .AddSingleton<IConfiguration>(configuration)
            .AddLogging()
            .AddBrickhouseInfrastructure()
            .BuildServiceProvider();
    }
}
