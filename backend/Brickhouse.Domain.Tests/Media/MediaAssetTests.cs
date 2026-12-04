using AwesomeAssertions;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Tests.Fixtures;
using Shared.Domain;

namespace Brickhouse.Domain.Tests.Media;

public class MediaAssetTests
{
    private static readonly Guid Id = Guid.CreateVersion7();
    private static readonly MediaFile File = new(Id, MediaFileType.Png, 5000, 800, 600, [320, 640], MediaKeys.ImageOriginal(Id, "png"));

    [Fact]
    public void Create_TakesTheFileAndTheCleanedDetails()
    {
        var alt = new Dictionary<string, string?> { ["nl"] = " Een foto ", ["en"] = "  ", ["de"] = null };

        var (result, asset) = MediaAsset.Create(File, new MediaDetails(" photo.png ", 0.25, 1, alt), DomainFixtures.Edit());

        result.IsSuccessful.Should().BeTrue();
        asset.Should().BeEquivalentTo(new
        {
            Id,
            Kind = MediaKind.Image,
            FileName = "photo.png",
            ContentType = "image/png",
            Size = 5000L,
            Width = 800,
            Height = 600,
            FocalX = 0.25,
            FocalY = 1.0,
            Widths = new[] { 320, 640 },
            OriginalKey = $"images/{Id}/original.png",
            CreatedAt = DomainFixtures.Now,
            CreatedBy = DomainFixtures.Editor,
            UpdatedAt = (DateTime?)null,
        });
        asset.Alt.Should().BeEquivalentTo(new Dictionary<string, string> { ["nl"] = "Een foto" });
    }

    public static TheoryData<MediaDetails, string> InvalidDetails => new()
    {
        { Details(fileName: " "), ValidationKeys.Media.FileNameRequired.TranslationKey },
        { Details(fileName: new string('a', MediaAsset.FileNameMaxLength + 1)), ValidationKeys.Media.FileNameTooLong.TranslationKey },
        { Details(focalX: -0.01), ValidationKeys.Media.FocalPointOutOfRange.TranslationKey },
        { Details(focalY: 1.01), ValidationKeys.Media.FocalPointOutOfRange.TranslationKey },
        { Details(focalX: double.NaN), ValidationKeys.Media.FocalPointOutOfRange.TranslationKey },
        { Details(altCode: "NL"), ValidationKeys.Media.AltLanguageInvalid.TranslationKey },
        { Details(altCode: "dutch"), ValidationKeys.Media.AltLanguageInvalid.TranslationKey },
        { Details(altText: new string('a', 501)), ValidationKeys.Media.AltTooLong.TranslationKey },
    };

    [Theory]
    [MemberData(nameof(InvalidDetails))]
    public void Create_WithInvalidDetails_Fails(MediaDetails details, string key)
    {
        var (result, _) = MediaAsset.Create(File, details, DomainFixtures.Edit());

        result.ValidationMessages.Select(message => message.TranslationKey).Should().Equal(key);
    }

    [Fact]
    public void Create_WithDetailsAtTheLimits_Succeeds()
    {
        var details = Details(fileName: new string('a', MediaAsset.FileNameMaxLength), focalX: 0, focalY: 1, altText: new string('a', 500));

        MediaAsset.Create(File, details, DomainFixtures.Edit()).IsSuccessful.Should().BeTrue();
    }

    [Fact]
    public void UpdateDetails_ReplacesTheEditableDetails()
    {
        var asset = DomainFixtures.Image();
        var later = DomainFixtures.Now.AddHours(1);

        var result = asset.UpdateDetails(new MediaDetails("hero.jpg", 0.1, 0.9, new Dictionary<string, string?> { ["en"] = "Hero" }), later);

        result.IsSuccessful.Should().BeTrue();
        asset.FileName.Should().Be("hero.jpg");
        asset.FocalX.Should().Be(0.1);
        asset.FocalY.Should().Be(0.9);
        asset.Alt.Should().BeEquivalentTo(new Dictionary<string, string> { ["en"] = "Hero" });
        asset.UpdatedAt.Should().Be(later);
    }

    [Fact]
    public void UpdateDetails_Invalid_ChangesNothing()
    {
        var asset = DomainFixtures.Image();

        var result = asset.UpdateDetails(Details(focalX: 2), DomainFixtures.Now);

        result.HasError(ValidationKeys.Media.FocalPointOutOfRange).Should().BeTrue();
        asset.FocalX.Should().Be(MediaAsset.DefaultFocal);
        asset.UpdatedAt.Should().BeNull();
    }

    private static MediaDetails Details(
        string fileName = "photo.png", double focalX = 0.5, double focalY = 0.5, string altCode = "nl", string altText = "Alt") =>
        new(fileName, focalX, focalY, new Dictionary<string, string?> { [altCode] = altText });
}
