using System.Net;
using Amazon.Runtime;
using Amazon.S3;
using Amazon.S3.Model;
using AwesomeAssertions;
using Brickhouse.Infrastructure.Storage;
using Microsoft.Extensions.Options;
using Moq;

namespace Brickhouse.Infrastructure.Tests.Storage;

/// <summary>The failure paths a healthy RustFS does not produce on demand.</summary>
public class S3MediaStorageUnitTests
{
    private const string Bucket = "media";

    private readonly Mock<IAmazonS3> _client = new();
    private readonly S3MediaStorage _sut;

    public S3MediaStorageUnitTests()
    {
        _sut = new S3MediaStorage(_client.Object, Options.Create(new MediaStorageOptions { Bucket = Bucket }));
    }

    [Fact]
    public async Task ExistsAsync_StoreFailsOtherwiseThanNotFound_Throws()
    {
        _client.Setup(client => client.GetObjectMetadataAsync(Bucket, "key", It.IsAny<CancellationToken>()))
            .ThrowsAsync(new AmazonS3Exception("denied") { StatusCode = HttpStatusCode.Forbidden });

        var act = () => _sut.ExistsAsync("key", CancellationToken.None);

        await act.Should().ThrowAsync<AmazonS3Exception>().WithMessage("denied");
    }

    [Fact]
    public async Task DeletePrefixAsync_StoreRefusesSomeKeys_Throws()
    {
        _client.Setup(client => client.Paginators.ListObjectsV2(It.IsAny<ListObjectsV2Request>()).Responses)
            .Returns(Pages(new ListObjectsV2Response { S3Objects = [new S3Object { Key = "images/a/1.webp" }] }));
        _client.Setup(client => client.DeleteObjectsAsync(It.IsAny<DeleteObjectsRequest>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(new DeleteObjectsResponse { DeleteErrors = [new DeleteError { Key = "images/a/1.webp", Code = "AccessDenied" }] });

        var act = () => _sut.DeletePrefixAsync("images/a/", CancellationToken.None);

        await act.Should().ThrowAsync<AmazonS3Exception>().WithMessage("*images/a/1.webp*AccessDenied*");
    }

    [Fact]
    public async Task PutAsync_ForwardOnlyStreamFailsWhileSpooling_ThrowsAndUploadsNothing()
    {
        await using var failing = new ForwardOnlyStream(new FailingStream());

        var act = () => _sut.PutAsync("key", failing, "video/mp4", CancellationToken.None);

        await act.Should().ThrowAsync<IOException>();
        _client.Verify(client => client.PutObjectAsync(It.IsAny<PutObjectRequest>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    private static IPaginatedEnumerable<ListObjectsV2Response> Pages(params ListObjectsV2Response[] pages)
    {
        var enumerable = new Mock<IPaginatedEnumerable<ListObjectsV2Response>>();
        enumerable.Setup(paginated => paginated.GetAsyncEnumerator(It.IsAny<CancellationToken>()))
            .Returns(() => pages.ToAsyncEnumerable().GetAsyncEnumerator());
        return enumerable.Object;
    }

    private sealed class FailingStream : MemoryStream
    {
        public override ValueTask<int> ReadAsync(Memory<byte> buffer, CancellationToken cancellationToken = default) =>
            throw new IOException("connection reset");
    }
}
