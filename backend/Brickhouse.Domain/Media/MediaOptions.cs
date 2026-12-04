namespace Brickhouse.Domain.Media;

/// <summary>The <c>Media</c> configuration section, as the domain needs it.</summary>
public sealed class MediaOptions
{
    public const string SectionName = "Media";

    /// <summary>
    /// The public URL of the bucket, such as <c>http://localhost:9400/&lt;site&gt;-media</c>. Every media URL
    /// is this followed by a key from <see cref="MediaKeys"/>.
    /// </summary>
    public string PublicBaseUrl { get; set; } = string.Empty;
}
