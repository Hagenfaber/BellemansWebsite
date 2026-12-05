using System.Text.RegularExpressions;

namespace Brickhouse.Domain.Contact;

/// <summary>Removes a visitor's details from a provider's text so it can be logged and stored.</summary>
public static class ContactRedaction
{
    public const string RedactedText = "[redacted]";

    private static readonly TimeSpan Timeout = TimeSpan.FromSeconds(1);

    /// <summary>
    /// <paramref name="text"/> with every value of <paramref name="personalData"/> replaced wherever it
    /// appears as a whole, case-insensitively, the longest first; null and empty texts stay as they are.
    /// </summary>
    public static string? Redact(string? text, IEnumerable<string?> personalData)
    {
        if (string.IsNullOrEmpty(text))
        {
            return text;
        }

        return personalData
            .Where(value => !string.IsNullOrEmpty(value))
            .OrderByDescending(value => value!.Length)
            .Aggregate(text, (redacted, value) => Replace(redacted, value!));
    }

    private static string Replace(string text, string value) =>
        Regex.Replace(
            text,
            $@"(?<!\w){Regex.Escape(value)}(?!\w)",
            RedactedText,
            RegexOptions.IgnoreCase | RegexOptions.CultureInvariant,
            Timeout);
}
