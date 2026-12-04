using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using AwesomeAssertions;
using Brickhouse.Admin.Api.Tests.Infrastructure;
using Brickhouse.Testing;

namespace Brickhouse.Admin.Api.Tests.Media;

/// <summary>The media library over the in-memory store, with real image processing.</summary>
public class MediaEndpointTests(AdminApiFixture fixture) : IClassFixture<AdminApiFixture>
{
    private HttpClient Editor => fixture.CreateClient(TestUser.Editor);

    [Fact]
    public async Task The_seeded_media_are_listed_with_urls_and_usage_counts()
    {
        var media = await (await Editor.GetAsync("/api/media")).ReadJsonAsync();

        var hero = media.Single("id", TestSite.HeroImageId.ToString());
        hero.GetProperty("kind").GetString().Should().Be("image");
        hero.GetProperty("width").GetInt32().Should().Be(1000);
        hero.GetProperty("widths").EnumerateArray().Select(width => width.GetInt32()).Should().Equal(320, 640, 960);
        hero.GetProperty("url").GetString().Should().Be($"{DatabaseRunner.MediaPublicBaseUrl}/images/{TestSite.HeroImageId}/960.webp");
        hero.GetProperty("thumbnailUrl").GetString().Should().EndWith("/640.webp");
        hero.GetProperty("usageCount").GetInt32().Should().BeGreaterThan(0);
        var logo = media.Single("id", TestSite.LogoId.ToString());
        logo.GetProperty("widths").GetArrayLength().Should().Be(0);
        logo.GetProperty("url").GetString().Should().EndWith($"/images/{TestSite.LogoId}/original.png");
        logo.GetProperty("srcset").ValueKind.Should().Be(System.Text.Json.JsonValueKind.Null);
        media.Single("id", TestSite.ClipId.ToString()).GetProperty("kind").GetString().Should().Be("video");
    }

    [Fact]
    public async Task Search_and_kind_filter_the_library()
    {
        var videos = await (await Editor.GetAsync("/api/media?kind=video")).ReadJsonAsync();
        var sky = await (await Editor.GetAsync("/api/media?search=blauwe")).ReadJsonAsync();

        videos.EnumerateArray().Should().OnlyContain(item => item.GetProperty("kind").GetString() == "video").And.NotBeEmpty();
        sky.EnumerateArray().Select(item => item.GetProperty("id").GetGuid()).Should().Contain(TestSite.HeroImageId);
    }

    [Fact]
    public async Task Uploading_an_image_stores_the_original_and_webp_variants()
    {
        var response = await UploadAsync(TestSite.ReadBytes("seed/media/images/hero.jpg"), "Zomer Foto.JPG", ("alt.nl", "Zomer"));

        response.StatusCode.Should().Be(HttpStatusCode.Created);
        var uploaded = await response.ReadJsonAsync();
        var id = uploaded.GetProperty("id").GetGuid();
        uploaded.GetProperty("fileName").GetString().Should().Be("Zomer Foto.JPG");
        uploaded.GetProperty("alt").GetProperty("nl").GetString().Should().Be("Zomer");
        uploaded.GetProperty("createdBy").GetString().Should().Be(TestUser.Editor.Name);
        fixture.Storage.Keys.Where(key => key.StartsWith($"images/{id}/", StringComparison.Ordinal))
            .Should().BeEquivalentTo($"images/{id}/original.jpg", $"images/{id}/320.webp", $"images/{id}/640.webp", $"images/{id}/960.webp");
        fixture.Storage.Get($"images/{id}/640.webp")!.ContentType.Should().Be("image/webp");
    }

    [Fact]
    public async Task Uploading_a_video_stores_it_as_is()
    {
        var bytes = TestSite.ReadBytes("seed/media/videos/clip.mp4");

        var uploaded = await (await UploadAsync(bytes, "Mijn Clip.mp4")).ReadJsonAsync();

        var id = uploaded.GetProperty("id").GetGuid();
        fixture.Storage.Get($"videos/{id}/mijn-clip.mp4")!.Content.Should().Equal(bytes);
        uploaded.GetProperty("url").GetString().Should().EndWith($"/videos/{id}/mijn-clip.mp4");
    }

    [Theory]
    [InlineData("not an image at all", "Media.UnsupportedType")]
    [InlineData("", "Media.FileRequired")]
    public async Task An_unsupported_or_empty_file_is_a_validation_problem(string content, string key)
    {
        var response = await UploadAsync(System.Text.Encoding.UTF8.GetBytes(content), "file.txt");

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await response.ReadJsonAsync()).ValidationKeys().Should().Equal(key);
    }

    [Fact]
    public async Task A_damaged_image_is_a_validation_problem()
    {
        byte[] truncated = [0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01];

        var response = await UploadAsync(truncated, "kapot.jpg");

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await response.ReadJsonAsync()).ValidationKeys().Should().Equal("Media.ImageUnreadable");
    }

    [Fact]
    public async Task Details_show_where_a_file_is_used()
    {
        var detail = await (await Editor.GetAsync($"/api/media/{TestSite.HeroImageId}")).ReadJsonAsync();

        var usages = detail.GetProperty("usages").EnumerateArray().ToList();
        usages.Should().Contain(usage => usage.GetProperty("field").GetString() == "image"
            && usage.GetProperty("sectionId").GetGuid() == TestSite.HeroSectionId
            && usage.GetProperty("sectionLabel").GetString() == "Hero"
            && usage.GetProperty("targetLabel").GetString() == "Start"
            && usage.GetProperty("document").GetString() == "published");
        usages.Should().Contain(usage => usage.GetProperty("field").GetString() == "ogImage");
    }

    [Fact]
    public async Task Updating_details_sets_name_focal_point_and_alt()
    {
        var id = (await (await UploadAsync(TestSite.ReadBytes("seed/media/images/logo.png"), "logo.png")).ReadJsonAsync()).GetProperty("id").GetGuid();

        var response = await Editor.PutAsJsonAsync($"/api/media/{id}", new { fileName = "Logo klein", focalX = 0.2, focalY = 0.8, alt = new { nl = "Klein logo", en = "" } });
        var invalid = await Editor.PutAsJsonAsync($"/api/media/{id}", new { fileName = "x", focalX = 1.5, focalY = 0.5 });

        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var updated = await response.ReadJsonAsync();
        updated.GetProperty("fileName").GetString().Should().Be("Logo klein");
        updated.GetProperty("focalX").GetDouble().Should().Be(0.2);
        updated.GetProperty("alt").EnumerateObject().Select(entry => entry.Name).Should().Equal("nl");
        invalid.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await invalid.ReadJsonAsync()).ValidationKeys().Should().Equal("Media.FocalPointOutOfRange");
    }

    [Fact]
    public async Task A_used_file_cannot_be_deleted_and_an_unused_one_is_removed_with_its_files()
    {
        var used = await Editor.DeleteAsync($"/api/media/{TestSite.HeroImageId}");
        var id = (await (await UploadAsync(TestSite.ReadBytes("seed/media/images/hero.jpg"), "weg.jpg")).ReadJsonAsync()).GetProperty("id").GetGuid();
        var unused = await Editor.DeleteAsync($"/api/media/{id}");
        var unknown = await Editor.DeleteAsync($"/api/media/{Guid.CreateVersion7()}");

        used.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await used.ReadJsonAsync()).GetProperty("usages").GetArrayLength().Should().BeGreaterThan(0);
        unused.StatusCode.Should().Be(HttpStatusCode.NoContent);
        fixture.Storage.Keys.Should().NotContain(key => key.Contains(id.ToString(), StringComparison.Ordinal));
        unknown.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    private Task<HttpResponseMessage> UploadAsync(byte[] content, string fileName, params (string Name, string Value)[] fields)
    {
        var form = new MultipartFormDataContent();
        var file = new ByteArrayContent(content);
        file.Headers.ContentType = new MediaTypeHeaderValue("application/octet-stream");
        form.Add(file, "file", fileName);
        foreach (var (name, value) in fields)
        {
            form.Add(new StringContent(value), name);
        }

        return Editor.PostAsync("/api/media", form);
    }
}
