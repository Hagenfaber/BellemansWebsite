using System.Reflection;

namespace Brickhouse.Testing;

/// <summary>The real site bundles in the repository (<c>sites/&lt;slug&gt;/seed</c>), read in place.</summary>
public static class RepositorySites
{
    public const string Bellemans = "bellemans";
    public const string Template = "_template";

    public static string Root { get; } =
        typeof(RepositorySites).Assembly.GetCustomAttributes<AssemblyMetadataAttribute>()
            .Single(attribute => attribute.Key == "RepositoryRoot").Value!;

    public static string SeedPath(string site) => Path.Combine(Root, "sites", site, "seed");
}
