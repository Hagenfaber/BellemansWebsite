using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Globals;
using Brickhouse.Domain.Languages;
using Brickhouse.Domain.Media;
using Brickhouse.Domain.Pages;
using Brickhouse.Domain.Publishing;
using Brickhouse.Domain.Redirects;
using JV.ResultUtilities;

namespace Brickhouse.Domain.Seeding;

/// <summary>
/// Brings an empty or partly seeded database up to the seed files, idempotently, on every Admin API
/// start. Three phases, each saved before the next reads: languages (missing codes only, existing
/// ones untouched); media (missing ids uploaded and processed, files missing from storage stored
/// again); then globals (only when absent) and pages (only when no page exists), published as
/// version 1 by <c>seed</c> with the draft equal to the published document, with the seed's redirects.
/// </summary>
public sealed class ContentSeeder(
    ILanguageRepository languages,
    IMediaRepository media,
    IMediaStorage storage,
    MediaService mediaService,
    IPageRepository pages,
    IGlobalsRepository globals,
    IRedirectRepository redirects,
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
        GlobalsDocument? globalsSeed,
        IReadOnlyList<PageSeed> pageSeeds,
        IReadOnlyList<RedirectRule> redirectSeeds,
        SeedReport report,
        CancellationToken cancellationToken)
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
            var seeded = SeedPages(pageSeeds, seededContext, edit, report);
            SeedRedirects(redirectSeeds, SiteRoutes.LivePaths(seeded, seededContext.DefaultLanguage), edit, report);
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

    /// <summary>Seeds the pages, then the posts (which need their blog page's routes); returns what was seeded.</summary>
    private List<Page> SeedPages(IReadOnlyList<PageSeed> seeds, DocumentValidationContext context, Edit edit, SeedReport report)
    {
        var seeded = new List<Page>();
        foreach (var seed in seeds.OrderBy(seed => seed.Kind))
        {
            var page = SeedPage(seed, seeded, context, edit, report);
            if (page is not null)
            {
                seeded.Add(page);
            }
        }

        return seeded;
    }

    private Page? SeedPage(PageSeed seed, List<Page> seeded, DocumentValidationContext context, Edit edit, SeedReport report)
    {
        var placement = CheckPlacement(seed, seeded);
        if (placement.IsFailure)
        {
            report.Reject(seed.Id.ToString(), placement.ValidationMessages.Select(message => message.TranslationKey));
            return null;
        }

        var blog = placement.Value;
        var issues = validator.ValidatePage(seed.Document, new PageIdentity(seed.Id, seed.IsHome, blog?.Id), context, ValidationMode.Draft);
        if (issues.HasErrors())
        {
            report.Reject(seed.Id.ToString(), issues);
            return null;
        }

        var page = blog is null
            ? Page.CreateSeeded(seed.Id, seed.IsHome, seed.SortOrder, seed.Document, edit)
            : Page.CreateSeededPost(seed.Id, blog, seed.Document, edit);
        pages.Save(page);
        pages.AddVersion(PageVersion.Create(page, page.LatestVersion, edit));
        report.PageAdded();
        report.Warned(issues.Count);
        return page;
    }

    /// <summary>A post's blog page, seeded before it; null for a page, which has no parent.</summary>
    private static Result<Page?> CheckPlacement(PageSeed seed, List<Page> seeded)
    {
        if (seed.Kind == PageKind.Page)
        {
            return seed.ParentId is null ? Result.Ok<Page?>(null) : Result.Error(ValidationKeys.Page.ParentNotAllowed);
        }

        var blog = seeded.Find(page => page.Id == seed.ParentId && !page.IsHome && !page.IsPost);
        return blog is null ? Result.Error(ValidationKeys.Page.BlogPageInvalid) : Result.Ok<Page?>(blog);
    }

    /// <summary>The seed's redirects, except those from a live page's path or from a path already redirected.</summary>
    private void SeedRedirects(IReadOnlyList<RedirectRule> seeds, IReadOnlySet<string> livePaths, Edit edit, SeedReport report)
    {
        var fromPaths = new HashSet<string>(StringComparer.Ordinal);
        foreach (var seed in seeds)
        {
            var (created, redirect) = Redirect.Create(seed, isAutomatic: false, edit);
            var outcome = created.IsFailure ? created : CheckRedirect(redirect.FromPath, livePaths, fromPaths);
            if (outcome.IsFailure)
            {
                report.Reject(seed.FromPath, outcome.ValidationMessages.Select(message => message.TranslationKey));
                continue;
            }

            redirects.Save(redirect);
            fromPaths.Add(redirect.FromPath);
            report.RedirectAdded();
        }
    }

    private static Result CheckRedirect(string fromPath, IReadOnlySet<string> livePaths, HashSet<string> fromPaths)
    {
        if (livePaths.Contains(fromPath))
        {
            return Result.Error(ValidationKeys.Redirect.FromPathIsLivePage);
        }

        return fromPaths.Contains(fromPath) ? Result.Error(ValidationKeys.Redirect.AlreadyExists, fromPath) : Result.Ok();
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
