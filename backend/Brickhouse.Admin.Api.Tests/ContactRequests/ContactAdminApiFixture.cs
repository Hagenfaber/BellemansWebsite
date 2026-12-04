using Brickhouse.Admin.Api.ContactRequests;
using Brickhouse.Admin.Api.Tests.Infrastructure;
using Brickhouse.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

namespace Brickhouse.Admin.Api.Tests.ContactRequests;

/// <summary>
/// The Admin API without its contact delivery jobs running on their own, so a test decides when a
/// request is delivered or purged (<see cref="CreateDispatcher"/>, <see cref="CreateRetentionJob"/>),
/// and helpers to arrange contact requests directly in the database.
/// </summary>
public sealed class ContactAdminApiFixture : AdminApiFixture
{
    public ContactRequestDispatcher CreateDispatcher() =>
        ActivatorUtilities.CreateInstance<ContactRequestDispatcher>(Factory.Services);

    public ContactRequestRetentionJob CreateRetentionJob() =>
        ActivatorUtilities.CreateInstance<ContactRequestRetentionJob>(Factory.Services);

    /// <summary>Inserts a contact request; returns its id.</summary>
    public async Task<Guid> InsertRequestAsync(
        string status = "Pending", DateTime? createdAt = null, DateTime? nextAttemptAt = null, int attempts = 0, string? lastError = null)
    {
        var id = Guid.CreateVersion7();
        var created = createdAt ?? DateTime.UtcNow;
        var next = status == "Pending" ? $"'{nextAttemptAt ?? created:O}'" : "NULL";
        var sent = status == "Sent" ? $"'{created:O}'" : "NULL";
        var error = lastError is null ? "NULL" : $"'{lastError}'";
        await DatabaseRunner.ExecuteAsync(ConnectionString,
            "INSERT INTO contact_requests (id, name, email, phone, message, language, page_path, created_at, status, attempts, " +
            "consecutive_failures, next_attempt_at, sent_at, last_error) VALUES " +
            $"('{id}', 'Zelda Quixote', 'zelda.quixote@example.com', '+32 470 99 88 77', 'Geheim bericht', 'nl', '/contact', " +
            $"'{created:O}', '{status}', {attempts}, {attempts}, {next}, {sent}, {error})");
        return id;
    }

    /// <summary>Inserts a delivery attempt of request <paramref name="requestId"/>.</summary>
    public Task InsertAttemptAsync(Guid requestId, DateTime at, bool success, int? statusCode, string responseText, string errorKind) =>
        DatabaseRunner.ExecuteAsync(ConnectionString,
            "INSERT INTO contact_delivery_attempts (id, contact_request_id, at, success, status_code, response_text, duration_ms, error_kind) " +
            $"VALUES ('{Guid.CreateVersion7()}', '{requestId}', '{at:O}', {success}, {statusCode?.ToString() ?? "NULL"}, '{responseText}', 120, '{errorKind}')");

    public Task<long> CountAsync(string table, string where) =>
        DatabaseRunner.ScalarAsync<long>(ConnectionString, $"SELECT count(*) FROM {table} WHERE {where}");

    protected override void ConfigureServices(IServiceCollection services)
    {
        var jobs = services.Where(descriptor => descriptor.ServiceType == typeof(IHostedService)
            && (descriptor.ImplementationType == typeof(ContactRequestDispatcher)
                || descriptor.ImplementationType == typeof(ContactRequestRetentionJob)))
            .ToList();
        foreach (var job in jobs)
        {
            services.Remove(job);
        }
    }
}
