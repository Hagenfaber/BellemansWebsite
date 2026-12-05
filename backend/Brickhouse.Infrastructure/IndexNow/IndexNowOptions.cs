namespace Brickhouse.Infrastructure.IndexNow;

/// <summary>
/// The <c>IndexNow</c> configuration section: whether published and deleted pages are submitted to
/// IndexNow (Bing, Yandex, Seznam, Naver, Yep; not Google), with which key, for which site.
/// </summary>
public sealed class IndexNowOptions
{
    public const string SectionName = "IndexNow";

    /// <summary>Off unless configured, so no environment pings search engines by accident.</summary>
    public bool Enabled { get; set; }

    /// <summary>The site's key: 8 to 128 letters, digits and hyphens. Public by design; the website serves it.</summary>
    public string Key { get; set; } = string.Empty;

    /// <summary>The public address of the website, such as <c>https://buildyouredge.be</c>, without a trailing slash.</summary>
    public string SiteUrl { get; set; } = string.Empty;

    /// <summary>Where submissions go; the shared endpoint forwards them to every participating search engine.</summary>
    public string Endpoint { get; set; } = "https://api.indexnow.org/indexnow";

    /// <summary>The site-relative path at which the website serves <see cref="Key"/> as plain text.</summary>
    public string KeyPath { get; set; } = "/indexnow-key.txt";

    /// <summary>How long changes are collected (and duplicates merged) before one submission goes out.</summary>
    public TimeSpan BatchDelay { get; set; } = TimeSpan.FromSeconds(10);

    /// <summary>The key file's absolute URL, sent as <c>keyLocation</c>.</summary>
    public string KeyLocation => SiteUrl + KeyPath;

    /// <summary>The host every submitted URL belongs to.</summary>
    public string Host => new Uri(SiteUrl).Host;

    /// <summary>The absolute URL of a site-relative path.</summary>
    public string UrlOf(string path) => SiteUrl + path;
}
