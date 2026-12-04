namespace Brickhouse.Public.Api.ContactRequests;

/// <summary><c>ContactRequests:RateLimit</c>: how many contact requests one client may send per window.</summary>
public sealed class ContactRateLimitOptions
{
    public const string SectionName = "ContactRequests:RateLimit";

    public int PermitLimit { get; set; } = 5;

    public int WindowSeconds { get; set; } = 600;

    public TimeSpan Window => TimeSpan.FromSeconds(WindowSeconds);

    public bool IsValid => PermitLimit >= 1 && WindowSeconds >= 1;
}
