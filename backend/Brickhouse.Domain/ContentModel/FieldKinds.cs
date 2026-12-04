using System.Diagnostics;

namespace Brickhouse.Domain.ContentModel;

public static class FieldKinds
{
    public const int TextMaxLength = 500;
    public const int LongTextMaxLength = 20_000;
    public const int AltMaxLength = 500;
    public const int LinkLabelMaxLength = 500;

    /// <summary>Text, images and links differ per language unless a field says otherwise.</summary>
    public static bool IsTranslatableByDefault(this FieldKind kind) =>
        kind is FieldKind.Text or FieldKind.LongText or FieldKind.Markdown or FieldKind.Image or FieldKind.Link;

    /// <summary>The longest value a string kind allows, and the ceiling for its <c>maxLength</c>.</summary>
    public static int? LengthLimit(this FieldKind kind) => kind switch
    {
        FieldKind.Text => TextMaxLength,
        FieldKind.LongText or FieldKind.Markdown => LongTextMaxLength,
        FieldKind.Image or FieldKind.Video or FieldKind.Link or FieldKind.Icon or FieldKind.Select
            or FieldKind.Boolean or FieldKind.List or FieldKind.Color or FieldKind.Number => null,
        _ => throw new UnreachableException($"Unknown field kind {kind}."),
    };

    public static bool HasOptions(this FieldKind kind) => kind is FieldKind.Icon or FieldKind.Select;
}
