using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Globals;
using Brickhouse.Domain.Languages;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Publishing;
using JV.ResultUtilities;

namespace Brickhouse.Domain.Seeding;

/// <summary>
/// Brings an empty or partly seeded database up to the seed files, idempotently, on every Admin API
/// start. Three phases, each saved before the next reads: languages (missing codes only, existing
/// ones untouched); media (missing ids uploaded and processed, files missing from storage stored
/// again); then globals (only when absent) and pages (only when no page exists), published as
/// version 1 by <c>seed</c> with the draft equal to the published document.
/// </summary>
public sealed class ContentSeeder(
    ILanguageRepository languages,
    IMediaRepository media,
    IMediaStorage storage,
    MediaService mediaService,
    IPageRepository pages,
    IGlobalsRepository globals,
    DocumentValidator validator,
    DocumentValidationContextFactory contexts,
    TimeProvider time)
{
    private const string GlobalsSubject = "globals";

    public async Task SeedLanguagesAsync(IReadOnlyList<LanguageSeed> seeds, SeedReport report, CancellationToken cancellationToken)
    {
        var existing = await languages.GetAllAsync(cancellationToken);
        var now = Now();
        foreach (var seed in seeds.Where(seed => !existing.Exists(language => language.Code == seed.Code)))
        {
            var (result, language) = Language.Create(seed.Code, seed.Name, now);
            if (result.IsFailure)
            {
                report.Reject(seed.Code, result.ValidationMessages.Select(message => message.TranslationKey));
                continue;
            }

            ApplySeedFlags(language, seed, existing.Exists(candidate => candidate.IsDefault), now);
            languages.Save(language);
            existing.Add(language);
            report.LanguageAdded();
        }
    }

    public async Task SeedMediaAsync(
        IReadOnlyList<MediaSeed> seeds, ISeedFiles files, SeedReport report, CancellationToken cancellationToken)
    {
        var existing = (await media.GetAllAsync(cancellationToken)).ToDictionary(asset => asset.Id);
        var edit = SeedEdit();
        foreach (var seed in seeds)
        {
            var outcome = await SeedMediumAsync(seed, existing.GetValueOrDefault(seed.Id), files, edit, report, cancellationToken);
            if (outcome.IsFailure)
            {
                report.Reject(seed.File, outcome.ValidationMessages.Select(message => message.TranslationKey));
            }
        }
    }

    private Task<Result> SeedMediumAsync(
        MediaSeed seed, MediaAsset? existing, ISeedFiles files, Edit edit, SeedReport report, CancellationToken cancellationToken)
    {
        if (existing is null)
        {
            return ImportAsync(seed, files, edit, report, cancellationToken);
        }

        return RestoreIfMissingAsync(existing, seed, files, report, cancellationToken);
    }

    public async Task SeedContentAsync(
        GlobalsDocument? globalsSeed, IReadOnlyList<PageSeed> pageSeeds, SeedReport report, CancellationToken cancellationToken)
    {
        var context = await contexts.CreateAsync(cancellationToken);
        var seededContext = WithPages(context, pageSeeds);
        var edit = SeedEdit();
        if (globalsSeed is not null && await globals.GetNonTrackingAsync(SiteGlobals.SingletonId, cancellationToken) is null)
        {
            SeedGlobals(globalsSeed, seededContext, edit, report);
        }

        if (!await pages.AnyAsync(cancellationToken))
        {
            SeedPages(pageSeeds, seededContext, edit, report);
        }
    }

    private void SeedGlobals(GlobalsDocument document, DocumentValidationContext context, Edit edit, SeedReport report)
    {
        var issues = validator.ValidateGlobals(document, context, ValidationMode.Draft);
        if (issues.HasErrors())
        {
            report.Reject(GlobalsSubject, issues);
            return;
        }

        var siteGlobals = SiteGlobals.Create(document, edit);
        var version = siteGlobals.Publish(edit);
        globals.Save(siteGlobals);
        globals.AddVersion(GlobalsVersion.Create(siteGlobals, version, edit));
        report.GlobalsSeeded();
        report.Warned(issues.Count);
    }

    private void SeedPages(IReadOnlyList<PageSeed> seeds, DocumentValidationContext context, Edit edit, SeedReport report)
    {
        foreach (var seed in seeds)
        {
            var issues = validator.ValidatePage(seed.Document, new PageIdentity(seed.Id, seed.IsHome), context, ValidationMode.Draft);
            if (issues.HasErrors())
            {
                report.Reject(seed.Id.ToString(), issues);
                continue;
            }

            var page = Page.CreateSeeded(seed.Id, seed.IsHome, seed.SortOrder, seed.Document, edit);
            pages.Save(page);
            pages.AddVersion(PageVersion.Create(page, page.LatestVersion, edit));
            report.PageAdded();
            report.Warned(issues.Count);
        }
    }

    private async Task<Result> ImportAsync(
        MediaSeed seed, ISeedFiles files, Edit edit, SeedReport report, CancellationToken cancellationToken)
    {
        var content = await ReadAsync(files, seed.File, cancellationToken);
        if (content is null)
        {
            return Result.Error(ValidationKeys.Media.FileRequired);
        }

        var upload = new MediaUpload(content, Path.GetFileName(seed.File), seed.Alt.ToDictionary(entry => entry.Key, entry => (string?)entry.Value));
        var (imported, _) = await mediaService.ImportAsync(seed.Id, upload, new Focal(seed.FocalX, seed.FocalY), edit, cancellationToken);
        if (imported.IsSuccessful)
        {
            report.MediumAdded();
        }

        return imported;
    }

    private async Task<Result> RestoreIfMissingAsync(
        MediaAsset asset, MediaSeed seed, ISeedFiles files, SeedReport report, CancellationToken cancellationToken)
    {
        if (await storage.ExistsAsync(asset.OriginalKey, cancellationToken))
        {
            return Result.Ok();
        }

        var content = await ReadAsync(files, seed.File, cancellationToken);
        if (content is null)
        {
            return Result.Error(ValidationKeys.Media.FileRequired);
        }

        var restored = await mediaService.RestoreFilesAsync(asset, content, cancellationToken);
        if (restored.IsSuccessful)
        {
            report.MediumRestored();
        }

        return restored;
    }

    private static async Task<byte[]?> ReadAsync(ISeedFiles files, string relativePath, CancellationToken cancellationToken)
    {
        await using var stream = files.Open(relativePath);
        if (stream is null)
        {
            return null;
        }

        using var buffer = new MemoryStream();
        await stream.CopyToAsync(buffer, cancellationToken);
        return buffer.ToArray();
    }

    /// <summary>Seeded pages may link to each other before any of them is in the database.</summary>
    private static DocumentValidationContext WithPages(DocumentValidationContext context, IEnumerable<PageSeed> seeds) => new()
    {
        DefaultLanguage = context.DefaultLanguage,
        LanguageCodes = context.LanguageCodes,
        Media = context.Media,
        PageIds = context.PageIds.Concat(seeds.Select(seed => seed.Id)).ToHashSet(),
        Slugs = context.Slugs,
    };

    /// <summary>A seeded default only becomes the default while no language is; there is only ever one.</summary>
    private static void ApplySeedFlags(Language language, LanguageSeed seed, bool defaultExists, DateTime now)
    {
        if (seed.IsDefault && !defaultExists)
        {
            language.MakeDefault(now);
            return;
        }

        if (seed.IsPublished)
        {
            language.Publish(now);
        }
    }

    private Edit SeedEdit() => new(Edit.SeedUser, Now());

    private DateTime Now() => time.GetUtcNow().UtcDateTime;
}
