using Brickhouse.Domain.Contact;

namespace Brickhouse.Admin.Api.Tests.ContactRequests.Unit;

/// <summary>Records when each request was sent (on the test clock) and answers with <see cref="Answer"/>.</summary>
internal sealed class RecordingContactSender(TimeProvider time, ContactEvents events) : IContactNotificationSender
{
    private readonly SemaphoreSlim _sent = new(0);

    public List<(Guid RequestId, DateTimeOffset At)> Sends { get; } = [];

    public Func<ContactRequest, ContactDeliveryResult> Answer { get; set; } =
        _ => ContactDeliveryResult.Success(202, "Accepted", TimeSpan.FromMilliseconds(40));

    public Task<ContactDeliveryResult> SendAsync(ContactRequest request, CancellationToken cancellationToken)
    {
        lock (Sends)
        {
            Sends.Add((request.Id, time.GetUtcNow()));
        }

        events.Add($"send {request.Id}");
        _sent.Release();
        return Task.FromResult(Answer(request));
    }

    /// <summary>Waits (in real time, at most five seconds) until one more send happened.</summary>
    public async Task WaitForSendAsync()
    {
        if (!await _sent.WaitAsync(TimeSpan.FromSeconds(5)))
        {
            throw new TimeoutException("No send happened.");
        }
    }
}

/// <summary>The order in which sends and saves happened.</summary>
internal sealed class ContactEvents
{
    private readonly List<string> _events = [];

    public IReadOnlyList<string> All
    {
        get
        {
            lock (_events)
            {
                return [.. _events];
            }
        }
    }

    public void Add(string description)
    {
        lock (_events)
        {
            _events.Add(description);
        }
    }
}
