using Brickhouse.Database;
using Microsoft.EntityFrameworkCore;
using Shared.Database;

namespace Brickhouse.Admin.Api.Tests.ContactRequests.Unit;

/// <summary>
/// A scope's DbContext factory whose context records each save instead of writing, so a test sees
/// when the delivery job saved, without a database.
/// </summary>
internal sealed class RecordingDbContextFactory(ContactEvents events, Func<Exception?> failure) : ICustomDbContextFactory<BrickhouseDbContext>
{
    private RecordingDbContext? _context;

    public BrickhouseDbContext CreateDbContext() => _context ??= new RecordingDbContext(events, failure);

    public BrickhouseDbContext CreateNew() => new RecordingDbContext(events, failure);

    public void Dispose() => _context?.Dispose();

    public async ValueTask DisposeAsync()
    {
        if (_context is not null)
        {
            await _context.DisposeAsync();
        }
    }

    private sealed class RecordingDbContext(ContactEvents events, Func<Exception?> failure)
        : BrickhouseDbContext(new DbContextOptions<BrickhouseDbContext>())
    {
        public override Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancellationToken = default)
        {
            var exception = failure();
            if (exception is not null)
            {
                return Task.FromException<int>(exception);
            }

            events.Add("save");
            return Task.FromResult(1);
        }
    }
}
