namespace Brickhouse.Admin.Bff.Authentication;

/// <summary>The names <c>SaveTokens</c> stores the OIDC tokens under in the session.</summary>
public static class BffTokenNames
{
    public const string AccessToken = "access_token";
    public const string RefreshToken = "refresh_token";
    public const string IdToken = "id_token";
    public const string ExpiresAt = "expires_at";
}
