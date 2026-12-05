using Brickhouse.Domain.ContentModel;

namespace Brickhouse.Testing;

/// <summary>
/// The small site every API test runs against: its own section library (stable, unlike the product's)
/// and a seed bundle with three languages (nl default, en published, fr not), three pages (home, over,
/// an unpublished one), the globals, two images (one too narrow for a WebP variant), a video, and the contact
/// e-mails: a notification and an enabled Dutch automatic reply.
/// </summary>
public static class TestSite
{
    public static readonly string Root = Path.Combine(AppContext.BaseDirectory, "TestSite");
    public static readonly string SeedPath = Path.Combine(Root, "seed");

    /// <summary>
    /// A second bundle with a blog: home (latest post), the blog page (nl <c>blog</c>, en <c>news</c>), two posts
    /// (<c>eerste</c>/<c>first</c> of 2025-01-15 in both languages, <c>tweede</c> of 2025-03-01 in Dutch only)
    /// and the redirects <c>/wiki</c> and <c>/en/wiki</c> to the first post. No media.
    /// </summary>
    public static readonly string BlogSeedPath = Path.Combine(Root, "blog-seed");
    public static readonly string ContentModelPath = Path.Combine(Root, "section-types.json");

    public static readonly Guid HomeId = new("0190d000-0000-7000-8000-000000000001");
    public static readonly Guid AboutId = new("0190d000-0000-7000-8000-000000000002");
    public static readonly Guid SecretId = new("0190d000-0000-7000-8000-000000000003");
    public static readonly Guid HeroImageId = new("0190d000-0000-7000-8000-00000000a001");
    public static readonly Guid LogoId = new("0190d000-0000-7000-8000-00000000a002");
    public static readonly Guid ClipId = new("0190d000-0000-7000-8000-00000000a003");
    public static readonly Guid HeroSectionId = new("0190d000-0000-7000-8000-0000000000b1");
    public static readonly Guid BlogId = new("0190d000-0000-7000-8000-00000000c002");
    public static readonly Guid FirstPostId = new("0190d000-0000-7000-8000-00000000c003");
    public static readonly Guid SecondPostId = new("0190d000-0000-7000-8000-00000000c004");

    /// <summary>The preview signing key the test hosts share, so a token the Admin API issues verifies in the Public API.</summary>
    public const string PreviewSigningKey = "test-preview-signing-key-0123456789-abcdef";

    public static IContentModelSource ContentModel { get; } = new FileContentModelSource(ContentModelPath);

    public static string ReadFile(string relativePath) => File.ReadAllText(Path.Combine(Root, relativePath));

    public static byte[] ReadBytes(string relativePath) => File.ReadAllBytes(Path.Combine(Root, relativePath));
}

/// <summary>A section library read from a file.</summary>
public sealed class FileContentModelSource(string path) : IContentModelSource
{
    public Stream? Open() => File.Exists(path) ? File.OpenRead(path) : null;
}
