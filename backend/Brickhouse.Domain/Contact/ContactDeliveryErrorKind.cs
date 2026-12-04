using System.Text.Json.Serialization;

namespace Brickhouse.Domain.Contact;

/// <summary>How a delivery attempt failed. Serialised in camelCase: <c>none</c>, <c>transient</c>, <c>permanent</c>.</summary>
[JsonConverter(typeof(JsonStringEnumConverter<ContactDeliveryErrorKind>))]
public enum ContactDeliveryErrorKind
{
    /// <summary>The attempt succeeded.</summary>
    [JsonStringEnumMemberName("none")]
    None,

    /// <summary>Timeouts, network errors, throttling and server errors: retried on <see cref="ContactRetrySchedule"/>.</summary>
    [JsonStringEnumMemberName("transient")]
    Transient,

    /// <summary>Only a configuration change fixes it (credentials, permissions, mailbox): the request fails at once.</summary>
    [JsonStringEnumMemberName("permanent")]
    Permanent,
}
