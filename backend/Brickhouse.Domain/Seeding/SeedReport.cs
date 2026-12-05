using Brickhouse.Domain.Documents;

namespace Brickhouse.Domain.Seeding;

/// <summary>What one seeding run changed, and what it refused and why.</summary>
public sealed class SeedReport
{
    private readonly List<SeedRejection> _rejections = [];

    public int LanguagesAdded { get; private set; }
    public int MediaAdded { get; private set; }
    public int MediaRestored { get; private set; }
    public int PagesAdded { get; private set; }
    public int RedirectsAdded { get; private set; }
    public bool GlobalsAdded { get; private set; }
    public int ContactEmailTemplatesAdded { get; private set; }

    /// <summary>Warnings in seeded documents (incomplete content); they are seeded regardless.</summary>
    public int Warnings { get; private set; }

    public IReadOnlyList<SeedRejection> Rejections => _rejections;

    internal void LanguageAdded() => LanguagesAdded++;

    internal void MediumAdded() => MediaAdded++;

    internal void MediumRestored() => MediaRestored++;

    internal void PageAdded() => PagesAdded++;

    internal void RedirectAdded() => RedirectsAdded++;

    internal void GlobalsSeeded() => GlobalsAdded = true;

    internal void ContactEmailTemplateAdded() => ContactEmailTemplatesAdded++;

    internal void Warned(int count) => Warnings += count;

    internal void Reject(string subject, IEnumerable<string> reasons) =>
        _rejections.Add(new SeedRejection(subject, [.. reasons]));

    internal void Reject(string subject, IEnumerable<Issue> issues) =>
        Reject(subject, issues.Where(issue => issue.Severity == IssueSeverity.Error)
            .Select(issue => $"{issue.Path}: {issue.Code} — {issue.Message}"));
}

/// <param name="Subject">
/// The language code, media file, page id, redirect path, <c>globals</c>, or contact e-mail
/// (<c>contact-emails:notification</c>, <c>contact-emails:autoReply:nl</c>) that was skipped.
/// </param>
/// <param name="Reasons">Why.</param>
public sealed record SeedRejection(string Subject, IReadOnlyList<string> Reasons);
