using System.Net;
using System.Text;
using System.Text.Json.Nodes;
using Amazon.S3.Model;
using AwesomeAssertions;
using Brickhouse.Domain.Media;
using Brickhouse.Infrastructure.Storage;
using Microsoft.Extensions.DependencyInjection;

namespace Brickhouse.Infrastructure.Tests.Storage;

public sealed class S3MediaStorageTests(RustFsFixture rustFs) : IClassFixture<RustFsFixture>, IDisposable
{
    private const string ContentType = "image/webp";

    private readonly HttpClient _anonymous = new();
    private readonly string _folder = $"images/{Guid.NewGuid()}/";
    private IMediaStorage Storage => rustFs.Storage;

    [Fact]
    public async Task PutAsync_ObjectIsPubliclyReadableWithItsContentTypeAndImmutableCaching()
    {
        var content = Encoding.UTF8.GetBytes("not really a webp");
        var key = $"{_folder}320.webp";

        await Storage.PutAsync(key, new MemoryStream(content), ContentType, CancellationToken.None);

        using var response = await _anonymous.GetAsync(rustFs.ObjectUrl(key));
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        (await response.Content.ReadAsByteArrayAsync()).Should().Equal(content);
        response.Content.Headers.ContentType!.MediaType.Should().Be(ContentType);
        response.Headers.CacheControl!.ToString().Should().Be(S3MediaStorage.ImmutableCacheControl);
    }

    [Fact]
    public async Task PutAsync_NonSeekableStream_StoresEveryByte()
    {
        var content = Enumerable.Range(0, 3 * 1024 * 1024).Select(index => (byte)(index % 251)).ToArray();
        var key = $"{_folder}clip.mp4";

        await using var stream = new ForwardOnlyStream(new MemoryStream(content));
        await Storage.PutAsync(key, stream, "video/mp4", CancellationToken.None);

        (await _anonymous.GetByteArrayAsync(rustFs.ObjectUrl(key))).Should().Equal(content);
    }

    [Fact]
    public async Task PutAsync_ExistingKey_Overwrites()
    {
        var key = $"{_folder}original.jpg";
        await PutTextAsync(key, "first");

        await PutTextAsync(key, "second");

        (await _anonymous.GetStringAsync(rustFs.ObjectUrl(key))).Should().Be("second");
    }

    [Fact]
    public async Task ExistsAsync_StoredKey_IsTrue()
    {
        var key = $"{_folder}original.png";
        await PutTextAsync(key, "png");

        (await Storage.ExistsAsync(key, CancellationToken.None)).Should().BeTrue();
    }

    [Fact]
    public async Task ExistsAsync_UnknownKey_IsFalse()
    {
        (await Storage.ExistsAsync($"{_folder}missing.png", CancellationToken.None)).Should().BeFalse();
    }

    [Fact]
    public async Task DeletePrefixAsync_RemovesEverythingUnderThePrefixAndNothingElse()
    {
        var sibling = $"images/{Guid.NewGuid()}/";
        string[] doomed = [$"{_folder}original.jpg", $"{_folder}320.webp", $"{_folder}640.webp"];
        foreach (var key in doomed.Append($"{sibling}original.jpg"))
        {
            await PutTextAsync(key, key);
        }

        await Storage.DeletePrefixAsync(_folder, CancellationToken.None);

        foreach (var key in doomed)
        {
            (await Storage.ExistsAsync(key, CancellationToken.None)).Should().BeFalse();
        }

        (await Storage.ExistsAsync($"{sibling}original.jpg", CancellationToken.None)).Should().BeTrue();
    }

    [Fact]
    public async Task DeletePrefixAsync_MoreObjectsThanOnePageOrBatch_RemovesThemAll()
    {
        var keys = Enumerable.Range(0, 1005).Select(index => $"{_folder}{index}.webp").ToList();
        await Parallel.ForEachAsync(keys, new ParallelOptions { MaxDegreeOfParallelism = 16 },
            async (key, cancellationToken) =>
                await Storage.PutAsync(key, new MemoryStream([1]), ContentType, cancellationToken));

        await Storage.DeletePrefixAsync(_folder, CancellationToken.None);

        (await Storage.ExistsAsync(keys[0], CancellationToken.None)).Should().BeFalse();
        (await Storage.ExistsAsync(keys[^1], CancellationToken.None)).Should().BeFalse();
        var listing = await rustFs.Client.ListObjectsV2Async(
            new ListObjectsV2Request { BucketName = RustFsFixture.Bucket, Prefix = _folder });
        listing.KeyCount.Should().Be(0);
    }

    [Fact]
    public async Task DeletePrefixAsync_NothingUnderThePrefix_DoesNothing()
    {
        var act = () => Storage.DeletePrefixAsync($"{_folder}nothing/", CancellationToken.None);

        await act.Should().NotThrowAsync();
    }

    [Fact]
    public async Task EnsureBucketAsync_AgainOnAnExistingBucket_KeepsItsObjectsAndPublicRead()
    {
        var key = $"{_folder}original.jpg";
        await PutTextAsync(key, "kept");

        await rustFs.Services.GetRequiredService<MediaBucketInitializer>().EnsureBucketAsync(CancellationToken.None);

        (await _anonymous.GetStringAsync(rustFs.ObjectUrl(key))).Should().Be("kept");
    }

    [Fact]
    public async Task EnsureBucketAsync_MissingBucket_CreatesItPubliclyReadable()
    {
        var bucket = $"fresh-{Guid.NewGuid():N}";
        var services = rustFs.CreateServices(bucket);
        var storage = services.GetRequiredService<IMediaStorage>();

        await services.GetRequiredService<MediaBucketInitializer>().EnsureBucketAsync(CancellationToken.None);
        await storage.PutAsync("images/a/original.jpg", new MemoryStream([42]), "image/jpeg", CancellationToken.None);

        var content = await _anonymous.GetByteArrayAsync($"{rustFs.ServiceUrl}/{bucket}/images/a/original.jpg");
        content.Should().Equal((byte)42);
    }

    [Fact]
    public async Task EnsureBucketAsync_StoresAPolicyThatGrantsAnonymousGetObjectAndNothingElse()
    {
        var response = await rustFs.Client.GetBucketPolicyAsync(new GetBucketPolicyRequest { BucketName = RustFsFixture.Bucket });

        var statement = JsonNode.Parse(response.Policy)!["Statement"]!.AsArray().Should().ContainSingle().Subject!;
        statement["Effect"]!.GetValue<string>().Should().Be("Allow");
        statement["Principal"]!["AWS"]!.AsArray().Select(node => node!.GetValue<string>()).Should().Equal("*");
        statement["Action"]!.AsArray().Select(node => node!.GetValue<string>()).Should().Equal("s3:GetObject");
        statement["Resource"]!.AsArray().Select(node => node!.GetValue<string>())
            .Should().Equal($"arn:aws:s3:::{RustFsFixture.Bucket}/*");
    }

    [Fact]
    public async Task Anonymous_CannotWriteOverwriteOrDeleteObjects()
    {
        var key = $"{_folder}original.jpg";
        await PutTextAsync(key, "owned");

        using var put = await _anonymous.PutAsync(rustFs.ObjectUrl(key), new StringContent("defaced"));
        using var create = await _anonymous.PutAsync(rustFs.ObjectUrl($"{_folder}new.jpg"), new StringContent("new"));
        using var delete = await _anonymous.DeleteAsync(rustFs.ObjectUrl(key));

        put.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        create.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        delete.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        (await _anonymous.GetStringAsync(rustFs.ObjectUrl(key))).Should().Be("owned");
        (await Storage.ExistsAsync($"{_folder}new.jpg", CancellationToken.None)).Should().BeFalse();
    }

    [Theory]
    [InlineData("")]
    [InlineData("?list-type=2")]
    [InlineData("?list-type=2&prefix=images/")]
    [InlineData("?policy")]
    public async Task Anonymous_CannotListTheBucketOrReadItsPolicy(string query)
    {
        await PutTextAsync($"{_folder}original.jpg", "listed?");

        using var response = await _anonymous.GetAsync($"{rustFs.ServiceUrl}/{RustFsFixture.Bucket}{query}");

        response.StatusCode.Should().Be(HttpStatusCode.Forbidden);
    }

    [Fact]
    public async Task Anonymous_CannotListBuckets()
    {
        using var response = await _anonymous.GetAsync(rustFs.ServiceUrl);

        response.StatusCode.Should().Be(HttpStatusCode.Forbidden);
    }

    public void Dispose() => _anonymous.Dispose();

    private Task PutTextAsync(string key, string text) =>
        Storage.PutAsync(key, new MemoryStream(Encoding.UTF8.GetBytes(text)), ContentType, CancellationToken.None);
}
