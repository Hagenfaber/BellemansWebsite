using AwesomeAssertions;
using Brickhouse.Domain.Contact;

namespace Brickhouse.Domain.Tests.Contact;

public class ContactRequestTimeTests
{
    [Theory]
    [InlineData("2026-12-04T08:05:00Z", "04/12/2026 09:05")]
    [InlineData("2026-07-01T21:30:00Z", "01/07/2026 23:30")]
    [InlineData("2026-12-31T23:59:00Z", "01/01/2027 00:59")]
    public void ToLocalText_IsBrusselsTimeZeroPaddedAnd24Hour(string utc, string expected)
    {
        var moment = DateTime.Parse(utc, System.Globalization.CultureInfo.InvariantCulture, System.Globalization.DateTimeStyles.AdjustToUniversal);

        ContactRequestTime.ToLocalText(moment).Should().Be(expected);
    }

    [Fact]
    public void ToLocalText_UnspecifiedKind_IsReadAsUtc()
    {
        ContactRequestTime.ToLocalText(new DateTime(2026, 3, 2, 10, 0, 0, DateTimeKind.Unspecified)).Should().Be("02/03/2026 11:00");
    }
}
