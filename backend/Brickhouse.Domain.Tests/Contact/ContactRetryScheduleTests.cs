using AwesomeAssertions;
using Brickhouse.Domain.Contact;

namespace Brickhouse.Domain.Tests.Contact;

public class ContactRetryScheduleTests
{
    public static TheoryData<int, TimeSpan> Delays() => new()
    {
        { 1, TimeSpan.FromMinutes(1) },
        { 2, TimeSpan.FromMinutes(5) },
        { 3, TimeSpan.FromMinutes(30) },
        { 4, TimeSpan.FromHours(2) },
        { 5, TimeSpan.FromHours(6) },
    };

    [Theory]
    [MemberData(nameof(Delays))]
    public void DelayAfter_EachFailure_IsTheScheduledDelay(int failures, TimeSpan expected)
    {
        ContactRetrySchedule.DelayAfter(failures, null).Should().Be(expected);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(6)]
    public void DelayAfter_OutsideTheSchedule_IsNull(int failures)
    {
        ContactRetrySchedule.DelayAfter(failures, TimeSpan.FromHours(1)).Should().BeNull();
    }

    [Fact]
    public void DelayAfter_LongerRetryAfter_Wins()
    {
        ContactRetrySchedule.DelayAfter(1, TimeSpan.FromMinutes(3)).Should().Be(TimeSpan.FromMinutes(3));
        ContactRetrySchedule.DelayAfter(2, TimeSpan.FromMinutes(3)).Should().Be(TimeSpan.FromMinutes(5));
    }

    [Fact]
    public void MaxAttempts_IsTheFirstAttemptPlusFiveRetries()
    {
        ContactRetrySchedule.MaxAttempts.Should().Be(6);
    }
}
