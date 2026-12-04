using Azure.Core;
using Azure.Core.Pipeline;
using Azure.Identity;

namespace Brickhouse.Infrastructure.Contact;

/// <summary>
/// Builds the app-only (client credentials) sign-in the Graph sender uses. <see cref="ClientSecretCredential"/>
/// caches the token until shortly before it expires, so one credential serves every send.
/// </summary>
/// <param name="transport">
/// The HTTP transport for the token endpoint; null for Azure's shared one. Tests pass a fake, so no
/// request leaves the process.
/// </param>
public sealed class GraphCredentialFactory(HttpPipelineTransport? transport = null)
{
    public TokenCredential Create(GraphMailOptions options)
    {
        var credentialOptions = new ClientSecretCredentialOptions { AuthorityHost = new Uri(options.AuthorityHost) };
        if (transport is not null)
        {
            credentialOptions.Transport = transport;
        }

        return new ClientSecretCredential(options.TenantId, options.ClientId, options.ClientSecret, credentialOptions);
    }
}
