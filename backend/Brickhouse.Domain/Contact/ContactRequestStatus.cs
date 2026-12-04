using System.Text.Json.Serialization;

namespace Brickhouse.Domain.Contact;

/// <summary>
/// Where a contact request is in its delivery. Serialised in camelCase (<c>pending</c>, <c>sent</c>,
/// <c>failed</c>) whatever enum converter the host registers, because the admin filters on these values.
/// </summary>
[JsonConverter(typeof(JsonStringEnumConverter<ContactRequestStatus>))]
public enum ContactRequestStatus
{
    /// <summary>Waiting for its first or next delivery attempt.</summary>
    [JsonStringEnumMemberName("pending")]
    Pending,

    /// <summary>The email provider accepted the notification.</summary>
    [JsonStringEnumMemberName("sent")]
    Sent,

    /// <summary>A permanent error, or every retry failed; only an admin's retry sends it again.</summary>
    [JsonStringEnumMemberName("failed")]
    Failed,
}
