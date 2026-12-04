namespace Brickhouse.Domain.Contact;

/// <summary>A page of contact requests, newest first, and how many there are in total.</summary>
public sealed record ContactRequestList(int Total, IReadOnlyList<ContactRequest> Items);

/// <summary>The requests that need an admin's attention: still waiting, and given up on.</summary>
public sealed record ContactRequestCounts(int Pending, int Failed);
