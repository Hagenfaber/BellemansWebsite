using System.Text.Json.Serialization;

namespace Brickhouse.Domain.ContentModel;

/// <summary>A value a select or icon field may take. In the JSON either <c>{ value, label }</c> or a bare string.</summary>
[JsonConverter(typeof(FieldOptionJsonConverter))]
public sealed record FieldOption(string Value, string? Label);
