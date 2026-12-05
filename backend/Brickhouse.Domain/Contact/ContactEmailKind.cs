using System.Text.Json.Serialization;

namespace Brickhouse.Domain.Contact;

/// <summary>
/// The two e-mails a contact request leads to. Serialised in camelCase (<c>notification</c>,
/// <c>autoReply</c>) whatever enum converter the host registers; stored by name.
/// </summary>
[JsonConverter(typeof(JsonStringEnumConverter<ContactEmailKind>))]
public enum ContactEmailKind
{
    /// <summary>To the configured recipients (the site owner), Reply-To the visitor. One template for every language.</summary>
    [JsonStringEnumMemberName("notification")]
    Notification,

    /// <summary>To the visitor, in the language they wrote in, when an enabled template exists for it.</summary>
    [JsonStringEnumMemberName("autoReply")]
    AutoReply,
}
