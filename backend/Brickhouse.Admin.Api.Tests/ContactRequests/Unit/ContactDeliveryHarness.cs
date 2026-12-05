using Brickhouse.Admin.Api.ContactRequests;
using Brickhouse.Database;
using Brickhouse.Domain.Contact;
using Brickhouse.Infrastructure.Contact;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Time.Testing;
using Shared.Database;

namespace Brickhouse.Admin.Api.Tests.ContactRequests.Unit;

/// <summary>
/// The delivery jobs over an in-memory repository, a recording sender and a DbContext that records its
/// saves, on a fake clock.
/// </summary>
internal sealed class ContactDeliveryHarness : IDisposable
{
    public static readonly DateTimeOffset Start = new(2026, 12, 4, 12, 0, 0, TimeSpan.Zero);

    private readonly ServiceProvider _services;

    public ContactDeliveryHarness(int sendSpacingMilliseconds = 0)
    {
        Sender = new RecordingContactSender(Time, Events);
        Options = new ContactRequestsOptions { SendSpacingMilliseconds = sendSpacingMilliseconds, RetentionDays = 90 };
        _services = new ServiceCollection()
            .AddSingleton<IContactRequestRepository>(Requests)
            .AddSingleton<IContactEmailTemplateRepository>(Templates)
            .AddScoped<ContactEmailComposer>()
            .AddSingleton<IContactEmailSender>(Sender)
            .AddSingleton<TimeProvider>(Time)
            .AddScoped<ContactDeliveryService>()
            .AddScoped<ICustomDbContextFactory<BrickhouseDbContext>>(_ => new RecordingDbContextFactory(Events, () => SaveFailure))
            .BuildServiceProvider(new ServiceProviderOptions { ValidateScopes = true, ValidateOnBuild = true });
    }

    public FakeTimeProvider Time { get; } = new(Start);

    public InMemoryContactRequests Requests { get; } = new();

    public InMemoryContactEmailTemplates Templates { get; } = new();

    public ContactEvents Events { get; } = new();

    public RecordingContactSender Sender { get; }

    public ContactRequestsOptions Options { get; }

    public ListLogger<ContactRequestDispatcher> DispatcherLog { get; } = new();

    public ListLogger<ContactRequestRetentionJob> RetentionLog { get; } = new();

    public ListLogger<ContactNotificationsStartupCheck> StartupLog { get; } = new();

    /// <summary>What the next save throws; null saves normally.</summary>
    public Exception? SaveFailure { get; set; }

    public ContactRequestDispatcher CreateDispatcher() => new(
        _services.GetRequiredService<IServiceScopeFactory>(),
        Microsoft.Extensions.Options.Options.Create(Options),
        new ContactNotificationsStartupCheck(Microsoft.Extensions.Options.Options.Create(Options), StartupLog),
        DispatcherLog,
        Time);

    public ContactRequestRetentionJob CreateRetentionJob() => new(
        _services.GetRequiredService<IServiceScopeFactory>(),
        Microsoft.Extensions.Options.Options.Create(Options),
        RetentionLog,
        Time);

    public void Dispose() => _services.Dispose();
}
