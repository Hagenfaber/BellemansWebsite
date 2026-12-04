using System.Globalization;

namespace Brickhouse.Domain.Contact;

/// <summary>
/// The moment a contact request arrived as the people reading the notification know it:
/// <c>dd/MM/yyyy HH:mm</c>, 24-hour, in the site's local time zone.
/// </summary>
public static class ContactRequestTime
{
    public const string TimeZoneId = "Europe/Brussels";
    public const string Format = "dd/MM/yyyy HH:mm";

    /// <summary>
    /// The IANA zone, from the tzdata the .NET runtime images ship. Without it the time is shown in UTC
    /// rather than failing the delivery.
    /// </summary>
    private static readonly TimeZoneInfo Zone =
        TimeZoneInfo.TryFindSystemTimeZoneById(TimeZoneId, out var zone) ? zone : TimeZoneInfo.Utc;

    public static string ToLocalText(DateTime utc) =>
        TimeZoneInfo.ConvertTimeFromUtc(DateTime.SpecifyKind(utc, DateTimeKind.Utc), Zone)
            .ToString(Format, CultureInfo.InvariantCulture);
}
