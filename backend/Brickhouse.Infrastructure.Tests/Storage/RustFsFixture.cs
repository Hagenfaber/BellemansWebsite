using Amazon.S3;
using Brickhouse.Domain.Media;
using Brickhouse.Infrastructure.Storage;
using DotNet.Testcontainers.Builders;
using DotNet.Testcontainers.Containers;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Brickhouse.Infrastructure.Tests.Storage;

/// <summary>
/// One RustFS container per test class, the version the compose stack runs, and the production
/// storage registrations pointed at it with the bucket already ensured.
/// </summary>
public sealed class RustFsFixture : IAsyncLifetime
{
    public const string Image = "rustfs/rustfs:1.0.6";
    public const string Bucket = "media-test";

    private const ushort S3Port = 9000;
    private const string AccessKey = "testadmin";
    private const string SecretKey = "testadmin-secret";

    /// <summary>Answers 200 once storage, IAM and locking are up; <c>/health</c> only says the process runs.</summary>
    private const string ReadinessPath = "/health/ready";

    private readonly IContainer _container = new ContainerBuilder(Image)
        .WithEnvironment("RUSTFS_ACCESS_KEY", AccessKey)
        .WithEnvironment("RUSTFS_SECRET_KEY", SecretKey)
        .WithEnvironment("RUSTFS_VOLUMES", "/data")
        .WithPortBinding(S3Port, assignRandomHostPort: true)
        .WithWaitStrategy(Wait.ForUnixContainer()
            .UntilHttpRequestIsSucceeded(request => request.ForPort(S3Port).ForPath(ReadinessPath)))
        .Build();

    private readonly List<ServiceProvider> _providers = [];

    public string ServiceUrl => $"http://{_container.Hostname}:{_container.GetMappedPublicPort(S3Port)}";

    public IServiceProvider Services { get; private set; } = null!;

    public IMediaStorage Storage => Services.GetRequiredService<IMediaStorage>();

    public IAmazonS3 Client => Services.GetRequiredService<IAmazonS3>();

    public async Task InitializeAsync()
    {
        await _container.StartAsync();
        Services = CreateServices(Bucket);
        await Services.GetRequiredService<MediaBucketInitializer>().EnsureBucketAsync(CancellationToken.None);
    }

    /// <summary>The storage registrations for <paramref name="bucket"/> on this container; disposed with the fixture.</summary>
    public IServiceProvider CreateServices(string bucket)
    {
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Media:Storage:ServiceUrl"] = ServiceUrl,
                ["Media:Storage:Bucket"] = bucket,
                ["Media:Storage:AccessKey"] = AccessKey,
                ["Media:Storage:SecretKey"] = SecretKey,
            })
            .Build();

        var provider = new ServiceCollection()
            .AddSingleton<IConfiguration>(configuration)
            .AddLogging()
            .AddMediaStorage()
            .BuildServiceProvider();
        _providers.Add(provider);
        return provider;
    }

    public string ObjectUrl(string key) => $"{ServiceUrl}/{Bucket}/{key}";

    public async Task DisposeAsync()
    {
        foreach (var provider in _providers)
        {
            await provider.DisposeAsync();
        }

        await _container.DisposeAsync();
    }
}
