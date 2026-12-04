using Brickhouse.Domain.Documents;
using Brickhouse.Domain.Publishing;

namespace Brickhouse.Domain.Globals;

/// <summary>The site-wide values: one row, with the same draft, publish and version mechanics as a page.</summary>
public sealed class SiteGlobals : PublishableEntity<GlobalsDocument>
{
    /// <summary>The id of the one and only globals row.</summary>
    public static readonly Guid SingletonId = new("00000000-0000-7000-8000-000000000001");

    private SiteGlobals()
    {
    }

    public static SiteGlobals Create(GlobalsDocument draft, Edit edit)
    {
        var globals = new SiteGlobals { Id = SingletonId };
        globals.ReplaceDraft(draft, edit);
        return globals;
    }

    /// <summary>Publishes the draft and returns the new version number.</summary>
    public int Publish(Edit edit) => MarkPublished(edit);
}
