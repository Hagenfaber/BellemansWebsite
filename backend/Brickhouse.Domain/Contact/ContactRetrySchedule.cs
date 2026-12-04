namespace Brickhouse.Domain.Contact;

/// <summary>
/// When a transient failure is retried: 1 minute, 5 minutes, 30 minutes, 2 hours and 6 hours after the
/// first five failures in a row; the sixth makes the request <see cref="ContactRequestStatus.Failed"/>.
/// </summary>
public static class ContactRetrySchedule
{
    public static readonly IReadOnlyList<TimeSpan> Delays =
    [
        TimeSpan.FromMinutes(1),
        TimeSpan.FromMinutes(5),
        TimeSpan.FromMinutes(30),
        TimeSpan.FromHours(2),
        TimeSpan.FromHours(6),
    ];

    /// <summary>Every attempt in one round: the first plus one per delay.</summary>
    public static int MaxAttempts => Delays.Count + 1;

    /// <summary>
    /// The wait after <paramref name="failures"/> transient failures in a row, at least the provider's
    /// <paramref name="retryAfter"/>; null when every retry is used up.
    /// </summary>
    public static TimeSpan? DelayAfter(int failures, TimeSpan? retryAfter)
    {
        if (failures < 1 || failures > Delays.Count)
        {
            return null;
        }

        var delay = Delays[failures - 1];
        return retryAfter > delay ? retryAfter : delay;
    }
}
