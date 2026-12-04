using Brickhouse.Admin.Api.Authentication;
using Brickhouse.Admin.Api.Controllers.Media.Models;
using Brickhouse.Admin.Api.Problems;
using Brickhouse.Domain;
using Brickhouse.Domain.Media;
using JV.ResultUtilities;
using JV.ResultUtilities.Exceptions;
using JV.ResultUtilities.Extensions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shared.Api.Mvc;
using Shared.Domain;

namespace Brickhouse.Admin.Api.Controllers.Media;

/// <summary>The media library: uploading, describing and deleting images and videos.</summary>
[ApiController]
[Authorize(Policy = AdminPolicies.ContentEditor)]
[Route("api/media")]
[Produces("application/json")]
[ProducesResponseType(401, Description = "No access token was found or it has expired.")]
[ProducesResponseType(403, Description = "The user holds neither content role.")]
public class MediaController(
    IMediaRepository repository,
    MediaService media,
    MediaUsageFinder usageFinder,
    MediaUrls urls,
    TimeProvider time) : ControllerBase
{
    /// <summary>The largest request: a video at the limit plus the multipart overhead.</summary>
    public const long MaxRequestBytes = MediaFileType.MaxVideoBytes + (1024 * 1024);

    private const string AltFieldPrefix = "alt.";

    [HttpGet]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("List the media library.")]
    [EndpointDescription("Lists media files newest first, optionally of one kind and matching a search in the file name or alt texts, each with its usage count.")]
    [ProducesResponseType<List<MediaResponse>>(200, Description = "The media files.")]
    public async Task<ActionResult<List<MediaResponse>>> List(
        [FromQuery] MediaKind? kind, [FromQuery] string? search, CancellationToken cancellationToken)
    {
        var assets = await repository.SearchNonTrackingAsync(kind, search, cancellationToken);
        var usages = await usageFinder.FindAllAsync(cancellationToken);
        var counts = usages.GroupBy(usage => usage.MediaId).ToDictionary(group => group.Key, group => group.Count());
        return Ok(assets.Select(asset => MediaResponse.Map(asset, urls, counts.GetValueOrDefault(asset.Id))).ToList());
    }

    [HttpPost]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [RequestSizeLimit(MaxRequestBytes)]
    [RequestFormLimits(MultipartBodyLengthLimit = MaxRequestBytes)]
    [Consumes("multipart/form-data")]
    [EndpointSummary("Upload a media file.")]
    [EndpointDescription("Uploads a JPEG, PNG or WebP image (≤ 20 MB) or an MP4 or WebM video (≤ 100 MB), recognised by its content. Images are auto-rotated, stripped of metadata and stored with WebP variants. Optional form fields alt.<language> set the default alt texts.")]
    [ProducesResponseType<MediaResponse>(201, Description = "The stored file.")]
    [ProducesResponseType<ValidationProblemDetails>(400, Description = "No file, an unsupported type, too large, or an unreadable image.")]
    public async Task<ActionResult<MediaResponse>> Upload(IFormFile? file, CancellationToken cancellationToken)
    {
        if (file is null || file.Length == 0)
        {
            throw new ResultException(ValidationKeys.Media.FileRequired);
        }

        var content = await ReadAsync(file, cancellationToken);
        var upload = new MediaUpload(content, file.FileName, AltFromForm());
        var (result, asset) = await media.UploadAsync(upload, User.EditAt(time), cancellationToken);
        result.ThrowIfFailure();
        return StatusCode(StatusCodes.Status201Created, MediaResponse.Map(asset, urls, 0));
    }

    [HttpGet("{id:guid}")]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Get a media file.")]
    [EndpointDescription("Returns the file's details and everywhere it is used.")]
    [ProducesResponseType<MediaDetailResponse>(200, Description = "The media file.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "No media file with this id.")]
    public async Task<ActionResult<MediaDetailResponse>> Get(Guid id, CancellationToken cancellationToken)
    {
        var asset = await repository.GetNonTrackingAsync(id, cancellationToken);
        if (asset is null)
        {
            return this.ResultProblem(Result.Error(ValidationKeys.Media.NotFound, id), StatusCodes.Status404NotFound);
        }

        var usages = await usageFinder.FindAsync(id, cancellationToken);
        return Ok(MediaDetailResponse.Map(asset, urls, usages));
    }

    [HttpPut("{id:guid}")]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Update a media file's details.")]
    [EndpointDescription("Sets the file name, focal point and default alt texts. The stored files never change.")]
    [ProducesResponseType<MediaResponse>(200, Description = "The updated media file.")]
    [ProducesResponseType<ValidationProblemDetails>(400, Description = "Invalid name, focal point or alt texts.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "No media file with this id.")]
    public async Task<ActionResult<MediaResponse>> Update(
        Guid id, [FromBody] UpdateMediaRequest request, CancellationToken cancellationToken)
    {
        var details = new MediaDetails(request.FileName, request.FocalX, request.FocalY, request.Alt);
        var (result, asset) = await media.UpdateAsync(id, details, User.EditAt(time), cancellationToken);
        if (result.HasError(ValidationKeys.Media.NotFound))
        {
            return this.ResultProblem(result, StatusCodes.Status404NotFound);
        }

        result.ThrowIfFailure();
        var usages = await usageFinder.FindAsync(id, cancellationToken);
        return Ok(MediaResponse.Map(asset, urls, usages.Count));
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Policy = AdminPolicies.ContentEditor)]
    [EndpointSummary("Delete a media file.")]
    [EndpointDescription("Deletes the file and its variants, unless a draft, a published document or the globals still use it.")]
    [ProducesResponseType(204, Description = "Media file deleted.")]
    [ProducesResponseType<ProblemDetails>(404, Description = "No media file with this id.")]
    [ProducesResponseType<MediaInUseProblemDetails>(409, Description = "The file is still used; the usages say where.")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var (result, deletion) = await media.DeleteAsync(id, User.EditAt(time), cancellationToken);
        if (result.HasError(ValidationKeys.Media.NotFound))
        {
            return this.ResultProblem(result, StatusCodes.Status404NotFound);
        }

        result.ThrowIfFailure();
        if (!deletion.Deleted)
        {
            return this.MediaInUseProblem(deletion.Usages);
        }

        return NoContent();
    }

    private Dictionary<string, string?> AltFromForm() =>
        Request.Form
            .Where(field => field.Key.StartsWith(AltFieldPrefix, StringComparison.Ordinal))
            .ToDictionary(field => field.Key[AltFieldPrefix.Length..], field => (string?)field.Value.ToString(), StringComparer.Ordinal);

    private static async Task<byte[]> ReadAsync(IFormFile file, CancellationToken cancellationToken)
    {
        using var buffer = new MemoryStream();
        await file.CopyToAsync(buffer, cancellationToken);
        return buffer.ToArray();
    }
}
