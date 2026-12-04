namespace Brickhouse.Domain.Contact;

/// <summary>Keeps the provider texts stored with a contact request storable and short.</summary>
public static class ContactTexts
{
    /// <summary>The longest provider response or error text stored (and shown in the admin).</summary>
    public const int MaxLength = 2000;

    /// <summary>
    /// The text without NUL characters, which Postgres refuses in a text column (a save that always fails
    /// would resend the request on every run), cut to <see cref="MaxLength"/>; null stays null.
    /// </summary>
    public static string? ForStorage(string? text)
    {
        if (text is null)
        {
            return null;
        }

        var storable = text.Replace("\0", string.Empty, StringComparison.Ordinal);
        return storable.Length <= MaxLength ? storable : storable[..MaxLength];
    }
}
