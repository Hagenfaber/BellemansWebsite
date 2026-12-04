using Microsoft.Extensions.Options;

namespace Brickhouse.Infrastructure.Contact;

/// <summary>
/// Stops the host at startup on settings that cannot work (a zero interval, a plain-http Graph URL).
/// Missing Graph credentials do not stop it: <see cref="ContactNotificationsStartupCheck"/> warns instead,
/// so the Admin API stays usable while the mailbox is being set up.
/// </summary>
public sealed class ContactRequestsOptionsValidator : IValidateOptions<ContactRequestsOptions>
{
    private const string Section = ContactRequestsOptions.SectionName;

    public ValidateOptionsResult Validate(string? name, ContactRequestsOptions options)
    {
        var failures = Failures(options).ToList();
        return failures.Count == 0 ? ValidateOptionsResult.Success : ValidateOptionsResult.Fail(failures);
    }

    private static IEnumerable<string> Failures(ContactRequestsOptions options)
    {
        if (options.RetentionDays < 1)
        {
            yield return $"{Section}:RetentionDays must be at least 1.";
        }

        if (options.DispatchIntervalSeconds < 1)
        {
            yield return $"{Section}:DispatchIntervalSeconds must be at least 1.";
        }

        if (options.SendSpacingMilliseconds < 0)
        {
            yield return $"{Section}:SendSpacingMilliseconds may not be negative.";
        }

        if (options.Graph.TimeoutSeconds < 1)
        {
            yield return $"{Section}:Graph:TimeoutSeconds must be at least 1.";
        }

        if (!IsHttpsUrl(options.Graph.AuthorityHost))
        {
            yield return $"{Section}:Graph:AuthorityHost must be an absolute https URL.";
        }

        if (!IsHttpsUrl(options.Graph.GraphBaseUrl))
        {
            yield return $"{Section}:Graph:GraphBaseUrl must be an absolute https URL.";
        }
    }

    private static bool IsHttpsUrl(string value) =>
        Uri.TryCreate(value, UriKind.Absolute, out var uri) && uri.Scheme == Uri.UriSchemeHttps;
}
