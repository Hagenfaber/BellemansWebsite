namespace Brickhouse.Domain.ContentModel;

/// <summary>The kinds of field a section type or the globals can have; serialised in camelCase.</summary>
public enum FieldKind
{
    Text,
    LongText,
    Markdown,
    Image,
    Video,
    Link,
    Icon,
    Select,
    Boolean,
    List,
    Color,
    Number,
}
