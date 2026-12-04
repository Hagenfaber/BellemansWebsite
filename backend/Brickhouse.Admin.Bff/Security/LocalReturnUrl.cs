namespace Brickhouse.Admin.Bff.Security;

/// <summary>
/// Where a login may send the browser afterwards: a path on this site only. Anything else (an
/// absolute URL, a protocol-relative <c>//host</c>, a <c>/\host</c> that browsers read as one)
/// would make <c>/bff/login</c> an open redirect, so it is replaced by <see cref="Fallback"/>.
/// </summary>
public static class LocalReturnUrl
{
    public const string Fallback = "/";

    public static string Sanitize(string? returnUrl)
    {
        if (string.IsNullOrEmpty(returnUrl) || !IsLocalPath(returnUrl))
        {
            return Fallback;
        }

        return returnUrl;
    }

    private static bool IsLocalPath(string url)
    {
        if (url[0] != '/' || url.Any(char.IsControl))
        {
            return false;
        }

        return url.Length == 1 || (url[1] != '/' && url[1] != '\\');
    }
}
