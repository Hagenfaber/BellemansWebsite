using Microsoft.Extensions.Options;

namespace Brickhouse.Public.Api.ContactRequests;

/// <summary>Stops the host at startup on a <c>ForwardedHeaders</c> entry that is not an address or CIDR range.</summary>
public sealed class TrustedProxyOptionsValidator : IValidateOptions<TrustedProxyOptions>
{
    public ValidateOptionsResult Validate(string? name, TrustedProxyOptions options)
    {
        var invalid = options.InvalidEntries();
        return invalid.Count == 0 ? ValidateOptionsResult.Success : ValidateOptionsResult.Fail(invalid);
    }
}
