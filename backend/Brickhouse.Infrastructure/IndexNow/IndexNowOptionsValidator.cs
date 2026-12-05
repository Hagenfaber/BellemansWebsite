using System.Text.RegularExpressions;
using Microsoft.Extensions.Options;

namespace Brickhouse.Infrastructure.IndexNow;

/// <summary>
/// Stops the host at startup on IndexNow settings that cannot work, but only when IndexNow is enabled: a
/// disabled section is never read.
/// </summary>
public sealed partial class IndexNowOptionsValidator : IValidateOptions<IndexNowOptions>
{
    private const string Section = IndexNowOptions.SectionName;

    public ValidateOptionsResult Validate(string? name, IndexNowOptions options)
    {
        if (!options.Enabled)
        {
            return ValidateOptionsResult.Success;
        }

        var failures = Failures(options).ToList();
        return failures.Count == 0 ? ValidateOptionsResult.Success : ValidateOptionsResult.Fail(failures);
    }

    private static IEnumerable<string> Failures(IndexNowOptions options)
    {
        if (!KeyPattern().IsMatch(options.Key))
        {
            yield return $"{Section}:Key must be 8 to 128 letters, digits or hyphens.";
        }

        if (!IsSiteUrl(options.SiteUrl))
        {
            yield return $"{Section}:SiteUrl must be an absolute http(s) URL without a trailing slash, query or fragment, such as https://example.com.";
        }

        if (!Uri.TryCreate(options.Endpoint, UriKind.Absolute, out var endpoint) || endpoint.Scheme != Uri.UriSchemeHttps)
        {
            yield return $"{Section}:Endpoint must be an absolute https URL.";
        }

        if (!options.KeyPath.StartsWith('/') || options.KeyPath.Length < 2)
        {
            yield return $"{Section}:KeyPath must be a site-relative path such as /indexnow-key.txt.";
        }

        if (options.BatchDelay < TimeSpan.Zero)
        {
            yield return $"{Section}:BatchDelay may not be negative.";
        }
    }

    private static bool IsSiteUrl(string value) =>
        Uri.TryCreate(value, UriKind.Absolute, out var uri)
        && uri.Scheme is "http" or "https"
        && !value.EndsWith('/')
        && uri.Query.Length == 0
        && uri.Fragment.Length == 0;

    [GeneratedRegex("^[a-zA-Z0-9-]{8,128}$")]
    private static partial Regex KeyPattern();
}
