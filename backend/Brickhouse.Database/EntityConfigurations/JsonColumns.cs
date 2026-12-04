using Brickhouse.Domain.Documents;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Brickhouse.Database.EntityConfigurations;

/// <summary>Documents and small maps stored as jsonb, written with <see cref="DocumentJson.Options"/>.</summary>
internal static class JsonColumns
{
    public const string Jsonb = "jsonb";

    /// <summary>The length limit of a user's display name in the "by" columns.</summary>
    public const int UserMaxLength = 255;

    /// <remarks>EF Core handles null values itself; the converter and comparer only ever see documents.</remarks>
    public static PropertyBuilder<T> HasDocumentConversion<T>(this PropertyBuilder<T> builder)
        where T : class?
    {
        var comparer = new ValueComparer<T>(
            (left, right) => DocumentJson.AreEqual(left, right),
            value => DocumentJson.Serialize(value).Length,
            value => DocumentJson.Clone(value));

        builder
            .HasConversion(value => DocumentJson.Serialize(value), json => DocumentJson.Deserialize<T>(json)!, comparer)
            .HasColumnType(Jsonb);
        return builder;
    }
}
