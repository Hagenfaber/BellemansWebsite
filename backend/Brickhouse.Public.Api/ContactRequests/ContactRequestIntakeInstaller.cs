using Microsoft.AspNetCore.Diagnostics;
using Microsoft.Extensions.Options;

namespace Brickhouse.Public.Api.ContactRequests;

public static class ContactRequestIntakeInstaller
{
    /// <summary>
    /// Adds what the contact form intake needs besides its domain service and repository: the per-visitor
    /// rate limit (<c>ContactRequests:RateLimit</c>), the trusted proxies for <c>X-Forwarded-For</c>
    /// (<c>ForwardedHeaders</c>), both validated at startup, and the 503 answer for an unavailable database,
    /// registered ahead of every other exception handler whatever the call order.
    /// </summary>
    public static IServiceCollection AddContactRequestIntake(this IServiceCollection services)
    {
        services.AddOptions<ContactRateLimitOptions>()
            .BindConfiguration(ContactRateLimitOptions.SectionName)
            .Validate(options => options.IsValid,
                $"{ContactRateLimitOptions.SectionName}:PermitLimit and WindowSeconds must be at least 1.")
            .ValidateOnStart();
        services.AddOptions<TrustedProxyOptions>()
            .BindConfiguration(TrustedProxyOptions.SectionName)
            .ValidateOnStart();
        services.AddSingleton<IValidateOptions<TrustedProxyOptions>, TrustedProxyOptionsValidator>();
        services.AddOptions<ForwardedHeadersOptions>()
            .Configure<IOptions<TrustedProxyOptions>, IHostEnvironment>(
                (options, proxies, environment) => proxies.Value.ApplyTo(options, environment.IsDevelopment()));

        services.AddRateLimiter(ContactRateLimiting.Configure);
        InsertFirstExceptionHandler<DatabaseUnavailableExceptionHandler>(services);
        return services;
    }

    /// <summary>
    /// First in the pipeline, before <c>UseExceptionHandler</c> (and after an explicit <c>UseRouting</c>):
    /// the visitor's address from trusted proxies, <c>Cache-Control: no-store</c> on <see cref="NoStoreAttribute"/>
    /// endpoints, then the rate limiter.
    /// </summary>
    public static WebApplication UseContactRequestIntake(this WebApplication app)
    {
        app.UseForwardedHeaders();
        app.Use(NoStoreAttribute.MarkAsync);
        app.UseRateLimiter();
        return app;
    }

    /// <summary>The exception handler middleware asks handlers in registration order; this one goes first.</summary>
    private static void InsertFirstExceptionHandler<THandler>(IServiceCollection services)
        where THandler : class, IExceptionHandler
    {
        var descriptor = ServiceDescriptor.Singleton<IExceptionHandler, THandler>();
        for (var index = 0; index < services.Count; index++)
        {
            if (services[index].ServiceType == typeof(IExceptionHandler))
            {
                services.Insert(index, descriptor);
                return;
            }
        }

        services.Add(descriptor);
    }
}
