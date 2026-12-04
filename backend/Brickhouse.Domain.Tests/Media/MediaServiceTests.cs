using AwesomeAssertions;
using Brickhouse.Domain.Activity;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Tests.Fixtures;
using Shared.Domain;

namespace Brickhouse.Domain.Tests.Media;

public class MediaServiceTests
{
    private static readonly byte[] Jpeg = [0xFF, 0xD8, 0xFF, 0xE0, 0x01, 0x02, 0x03];
    private static readonly byte[] Mp4 = [0x00, 0x00, 0x00, 0x20, .. "ftypisom"u8, 0x07];
    private static readonly Dictionary<string, string?> DutchAlt = new() { ["nl"] = "Een foto" };

    private readonly InMemorySite _site = InMemorySite.WithLanguages();

    [Fact]
    public async Task UploadAsync_NoContent_FailsWithFileRequired()
    {
        var (result, _) = await UploadAsync([]);

        result.HasError(ValidationKeys.Media.FileRequired).Should().BeTrue();
    }

    [Fact]
    public async Task UploadAsync_UnrecognisedContent_FailsWithUnsupportedType()
    {
        var (result, _) = await UploadAsync([.. "GIF89a"u8, 0x01]);

        result.HasError(ValidationKeys.Media.UnsupportedType).Should().BeTrue();
        _site.ImageProcessor.Calls.Should().Be(0);
    }

    [Fact]
    public async Task UploadAsync_ImageOverItsSizeLimit_FailsWithTooLarge()
    {
        var content = new byte[MediaFileType.MaxImageBytes + 1];
        Jpeg.CopyTo(content, 0);

        var (result, _) = await UploadAsync(content);

        result.HasError(ValidationKeys.Media.TooLarge).Should().BeTrue();
        result.ValidationMessages.Single().Parameters.Should().Equal("20");
        _site.Storage.Keys.Should().BeEmpty();
    }

    [Fact]
    public async Task UploadAsync_Image_StoresTheOriginalAndAWebPPerWidth()
    {
        var (result, asset) = await UploadAsync(Jpeg);

        result.IsSuccessful.Should().BeTrue();
        _site.Storage.Keys.Should().BeEquivalentTo(
        [
            $"images/{asset.Id}/original.jpg", $"images/{asset.Id}/320.webp", $"images/{asset.Id}/640.webp", $"images/{asset.Id}/960.webp",
        ]);
        _site.Storage.ContentOf($"images/{asset.Id}/original.jpg").Should().Equal(Jpeg);
        _site.Storage.ContentTypeOf($"images/{asset.Id}/original.jpg").Should().Be("image/jpeg");
        _site.Storage.ContentTypeOf($"images/{asset.Id}/640.webp").Should().Be("image/webp");
        asset.Should().BeEquivalentTo(new
        {
            Kind = MediaKind.Image,
            ContentType = "image/jpeg",
            FileName = "photo.jpg",
            Size = (long)Jpeg.Length,
            Width = 1000,
            Height = 750,
            Widths = new[] { 320, 640, 960 },
            OriginalKey = $"images/{asset.Id}/original.jpg",
            FocalX = MediaAsset.DefaultFocal,
            FocalY = MediaAsset.DefaultFocal,
        });
        asset.Alt.Should().BeEquivalentTo(new Dictionary<string, string> { ["nl"] = "Een foto" });
        _site.Media.Items.Should().Equal(asset);
        _site.Activity.Items.Should().ContainSingle().Which.Should().BeEquivalentTo(
            new { Action = ActivityActions.MediaUploaded, TargetType = ActivityTargets.Media, TargetId = (Guid?)asset.Id, TargetLabel = "photo.jpg" });
    }

    [Fact]
    public async Task UploadAsync_ImageNarrowerThanTheSmallestWidth_StoresOnlyTheOriginal()
    {
        _site.ImageProcessor.Width = 200;

        var (_, asset) = await UploadAsync(Jpeg);

        asset.Widths.Should().BeEmpty();
        _site.Storage.Keys.Should().Equal($"images/{asset.Id}/original.jpg");
    }

    [Fact]
    public async Task UploadAsync_UnreadableImage_FailsAndStoresNothing()
    {
        _site.ImageProcessor.Unreadable = true;

        var (result, _) = await UploadAsync(Jpeg);

        result.HasError(ValidationKeys.Media.ImageUnreadable).Should().BeTrue();
        _site.Storage.Keys.Should().BeEmpty();
        _site.Media.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task UploadAsync_Video_StoresTheFileAsItIs()
    {
        var (result, asset) = await UploadAsync(Mp4, "My Clip.MP4");

        result.IsSuccessful.Should().BeTrue();
        _site.ImageProcessor.Calls.Should().Be(0);
        var key = $"videos/{asset.Id}/my-clip.mp4";
        _site.Storage.Keys.Should().Equal(key);
        _site.Storage.ContentOf(key).Should().Equal(Mp4);
        _site.Storage.ContentTypeOf(key).Should().Be("video/mp4");
        asset.Should().BeEquivalentTo(new { Kind = MediaKind.Video, OriginalKey = key, Size = (long)Mp4.Length, Width = (int?)null, Widths = Array.Empty<int>() });
    }

    [Fact]
    public async Task UploadAsync_WithInvalidDetails_FailsAndSavesNoAsset()
    {
        var (result, _) = await UploadAsync(Jpeg, fileName: "   ");

        result.HasError(ValidationKeys.Media.FileNameRequired).Should().BeTrue();
        _site.Media.Items.Should().BeEmpty();
        _site.Activity.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task UploadAsync_WithInvalidDetails_StoresNoFiles()
    {
        await UploadAsync(Jpeg, fileName: "   ");

        _site.Storage.Keys.Should().BeEmpty();
    }

    [Fact]
    public async Task ImportAsync_KeepsTheGivenIdAndFocalPoint()
    {
        var id = Guid.CreateVersion7();

        var (result, asset) = await _site.MediaService.ImportAsync(
            id, new MediaUpload(Jpeg, "photo.jpg", DutchAlt), new Focal(0.2, 0.8), DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        asset.Id.Should().Be(id);
        asset.FocalX.Should().Be(0.2);
        asset.FocalY.Should().Be(0.8);
    }

    [Fact]
    public async Task RestoreFilesAsync_StoresTheFilesAgainUnderTheSameId()
    {
        var asset = DomainFixtures.Image(width: 1000);

        var result = await _site.MediaService.RestoreFilesAsync(asset, Jpeg, CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        _site.Storage.Keys.Should().Contain($"images/{asset.Id}/original.jpg").And.HaveCount(4);
        _site.Media.Items.Should().BeEmpty();
        _site.Activity.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task RestoreFilesAsync_UnsupportedContent_Fails()
    {
        var result = await _site.MediaService.RestoreFilesAsync(DomainFixtures.Image(), "not an image"u8.ToArray(), CancellationToken.None);

        result.HasError(ValidationKeys.Media.UnsupportedType).Should().BeTrue();
    }

    [Fact]
    public async Task RestoreFilesAsync_UnreadableImage_Fails()
    {
        _site.ImageProcessor.Unreadable = true;

        var result = await _site.MediaService.RestoreFilesAsync(DomainFixtures.Image(), Jpeg, CancellationToken.None);

        result.HasError(ValidationKeys.Media.ImageUnreadable).Should().BeTrue();
    }

    [Fact]
    public async Task UpdateAsync_UnknownFile_FailsWithNotFound()
    {
        var (result, _) = await _site.MediaService.UpdateAsync(
            Guid.CreateVersion7(), DomainFixtures.Details(), DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Media.NotFound).Should().BeTrue();
    }

    [Fact]
    public async Task UpdateAsync_InvalidDetails_Fails()
    {
        var asset = _site.Add(DomainFixtures.Image());

        var (result, _) = await _site.MediaService.UpdateAsync(asset.Id, DomainFixtures.Details(" "), DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Media.FileNameRequired).Should().BeTrue();
        _site.Activity.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task UpdateAsync_ValidDetails_UpdatesAndRecords()
    {
        var asset = _site.Add(DomainFixtures.Image());
        var edit = DomainFixtures.Edit(DomainFixtures.Now.AddHours(1));

        var (result, updated) = await _site.MediaService.UpdateAsync(asset.Id, DomainFixtures.Details("hero.jpg"), edit, CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        updated.FileName.Should().Be("hero.jpg");
        updated.UpdatedAt.Should().Be(edit.At);
        _site.Activity.Actions.Should().Equal(ActivityActions.MediaUpdated);
    }

    [Fact]
    public async Task DeleteAsync_UnknownFile_FailsWithNotFound()
    {
        var (result, _) = await _site.MediaService.DeleteAsync(Guid.CreateVersion7(), DomainFixtures.Edit(), CancellationToken.None);

        result.HasError(ValidationKeys.Media.NotFound).Should().BeTrue();
    }

    [Fact]
    public async Task DeleteAsync_FileInUse_IsKeptAndTheUsagesAreReported()
    {
        var (_, asset) = await UploadAsync(Jpeg);
        _site.Add(DomainFixtures.Page(DomainFixtures.Document(("nl", "over")).WithSections(
            DomainFixtures.Section("hero", $$"""{ "image": { "nl": { "mediaId": "{{asset.Id}}" } } }"""))));

        var (result, deletion) = await _site.MediaService.DeleteAsync(asset.Id, DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        deletion.Deleted.Should().BeFalse();
        deletion.Usages.Should().ContainSingle().Which.Field.Should().Be("image");
        _site.Media.Items.Should().Contain(asset);
        _site.Storage.Keys.Should().NotBeEmpty();
        _site.Activity.Actions.Should().Equal(ActivityActions.MediaUploaded);
    }

    [Fact]
    public async Task DeleteAsync_UnusedFile_DeletesTheAssetAndOnlyItsFiles()
    {
        var (_, kept) = await UploadAsync(Jpeg);
        var (_, asset) = await UploadAsync(Mp4, "clip.mp4");

        var (result, deletion) = await _site.MediaService.DeleteAsync(asset.Id, DomainFixtures.Edit(), CancellationToken.None);

        result.IsSuccessful.Should().BeTrue();
        deletion.Should().BeEquivalentTo(new MediaDeletion(Deleted: true, []));
        _site.Media.Items.Should().Equal(kept);
        _site.Storage.Keys.Should().OnlyContain(key => key.StartsWith($"images/{kept.Id}/"));
        _site.Activity.Actions.Should().EndWith(ActivityActions.MediaDeleted);
    }

    private Task<JV.ResultUtilities.Result<MediaAsset>> UploadAsync(byte[] content, string fileName = "photo.jpg") =>
        _site.MediaService.UploadAsync(new MediaUpload(content, fileName, DutchAlt), DomainFixtures.Edit(), CancellationToken.None);
}
