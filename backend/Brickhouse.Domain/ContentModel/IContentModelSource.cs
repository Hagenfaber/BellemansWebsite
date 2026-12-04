namespace Brickhouse.Domain.ContentModel;

/// <summary>Where the section library is read from; null when it is absent.</summary>
public interface IContentModelSource
{
    Stream? Open();
}

/// <summary><c>ContentModel/section-types.json</c>, embedded in this assembly at build time.</summary>
public sealed class EmbeddedContentModelSource : IContentModelSource
{
    public const string ResourceName = "Brickhouse.Domain.ContentModel.section-types.json";

    public Stream? Open() => typeof(EmbeddedContentModelSource).Assembly.GetManifestResourceStream(ResourceName);
}
