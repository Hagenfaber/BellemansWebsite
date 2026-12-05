using Brickhouse.Domain.Seeding;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Shared.Database;

namespace Brickhouse.Database.Seeding;

/// <summary>
/// Applies pending migrations, then runs the <see cref="ContentSeeder"/>'s three phases and the
/// <see cref="ContactEmailSeeder"/> in one transaction, saving after each so the next phase reads what
/// the previous one added. Runs at Admin
/// API startup when <c>Database:MigrateOnStartup</c> is true; running it again changes nothing.
/// </summary>
public sealed class DatabaseInitializer(
    ICustomDbContextFactory<BrickhouseDbContext> dbContextFactory,
    ContentSeeder seeder,
    ContactEmailSeeder contactEmailSeeder,
    ISeedDataSource seedDataSource,
    ILogger<DatabaseInitializer> logger)
{
    public async Task<SeedReport> InitializeAsync(CancellationToken cancellationToken)
    {
        var context = dbContextFactory.CreateDbContext();
        await context.Database.MigrateAsync(cancellationToken);

        if (seedDataSource is DirectorySeedDataSource { IsConfigured: false })
        {
            logger.LogWarning("Site:SeedPath is not set; the database is migrated but nothing is seeded.");
        }

        var seed = SeedDataReader.Read(seedDataSource, logger);
        var report = new SeedReport();
        await using var transaction = await context.Database.BeginTransactionAsync(cancellationToken);
        await seeder.SeedLanguagesAsync(seed.Languages, report, cancellationToken);
        await context.SaveChangesAsync(cancellationToken);
        await seeder.SeedMediaAsync(seed.Media, seedDataSource, report, cancellationToken);
        await context.SaveChangesAsync(cancellationToken);
        await seeder.SeedContentAsync(seed.Globals, seed.Pages, seed.Redirects, report, cancellationToken);
        await context.SaveChangesAsync(cancellationToken);
        await contactEmailSeeder.SeedAsync(seed.ContactEmails, report, cancellationToken);
        await context.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        LogReport(report);
        return report;
    }

    private void LogReport(SeedReport report)
    {
        logger.LogInformation(
            "Seeded {LanguagesAdded} languages, {MediaAdded} media files ({MediaRestored} restored to storage), "
            + "{PagesAdded} pages, {RedirectsAdded} redirects, {Globals} globals and {ContactEmailTemplatesAdded} contact e-mail templates; "
            + "{Warnings} content warnings.",
            report.LanguagesAdded, report.MediaAdded, report.MediaRestored, report.PagesAdded, report.RedirectsAdded,
            report.GlobalsAdded ? "the" : "no", report.ContactEmailTemplatesAdded, report.Warnings);

        foreach (var rejection in report.Rejections)
        {
            logger.LogWarning("Seed item {Subject} was skipped: {Reasons}", rejection.Subject, string.Join("; ", rejection.Reasons));
        }
    }
}
