namespace Brickhouse.Admin.Bff.Endpoints;

/// <param name="WebsiteUrl">The site's public website (<c>Bff:WebsiteUrl</c>): the admin's links and preview.</param>
public sealed record ConfigResponse(string WebsiteUrl);
