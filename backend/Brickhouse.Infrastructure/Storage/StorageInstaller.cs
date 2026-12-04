using Amazon.Runtime;
using Amazon.S3;
using Brickhouse.Domain.Media;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace Brickhouse.Infrastructure.Storage;

public static class StorageInstaller
{
    /// <summary>
    /// Adds <see cref="IMediaStorage"/> over the S3-compatible store <c>Media:Storage</c> names, and the
    /// <see cref="MediaBucketInitializer"/>. The options are read when the client is first resolved, so
    /// a host that never touches media needs no storage configuration.
    /// </summary>
    public static IServiceCollection AddMediaStorage(this IServiceCollection services)
    {
        services.AddOptions<MediaStorageOptions>()
            .BindConfiguration(MediaStorageOptions.SectionName)
            .Validate(options => options.IsComplete,
                $"{MediaStorageOptions.SectionName} needs a ServiceUrl, Bucket, AccessKey and SecretKey.");

        services.AddSingleton<IAmazonS3>(provider =>
            CreateClient(provider.GetRequiredService<IOptions<MediaStorageOptions>>().Value));
        services.AddSingleton<IMediaStorage, S3MediaStorage>();
        services.AddSingleton<MediaBucketInitializer>();
        return services;
    }

    /// <summary>
    /// Path-style addressing, and checksums only where S3 requires them: the AWS SDK v4 defaults (a
    /// CRC32 trailer on every upload) are not understood by every S3-compatible store.
    /// </summary>
    private static AmazonS3Client CreateClient(MediaStorageOptions options)
    {
        var config = new AmazonS3Config
        {
            ServiceURL = options.ServiceUrl,
            ForcePathStyle = true,
            AuthenticationRegion = options.Region,
            RequestChecksumCalculation = RequestChecksumCalculation.WHEN_REQUIRED,
            ResponseChecksumValidation = ResponseChecksumValidation.WHEN_REQUIRED,
        };

        return new AmazonS3Client(new BasicAWSCredentials(options.AccessKey, options.SecretKey), config);
    }
}
