using System.Text.Json;
using System.Text.Json.Serialization;

namespace Brickhouse.Infrastructure.Contact;

/// <summary>
/// The error Microsoft Graph answers with: <c>{ "error": { "code", "message", "innerError": { "request-id",
/// "date" } } }</c>. The request id and date are what Microsoft support asks for.
/// </summary>
internal sealed record GraphError(string? Code, string? Message, string? RequestId, string? Date)
{
    private const string NoDetails = "Microsoft Graph sent no error details.";

    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    /// <summary>The error in <paramref name="body"/>; a body that is not Graph's error JSON becomes the message.</summary>
    public static GraphError Parse(string body)
    {
        var error = TryRead(body);
        if (error is null)
        {
            return new GraphError(null, string.IsNullOrWhiteSpace(body) ? null : body.Trim(), null, null);
        }

        return new GraphError(error.Code, error.Message, error.InnerError?.RequestId, error.InnerError?.Date);
    }

    /// <summary>One line for the attempt's response text: <c>code: message (request-id …, date …)</c>.</summary>
    public string Describe()
    {
        var summary = string.Join(": ", new[] { Code, Message }.Where(part => !string.IsNullOrWhiteSpace(part)));
        if (summary.Length == 0)
        {
            summary = NoDetails;
        }

        return RequestId is null ? summary : $"{summary} (request-id {RequestId}, date {Date})";
    }

    private static ErrorBody? TryRead(string body)
    {
        try
        {
            return JsonSerializer.Deserialize<ErrorEnvelope>(body, JsonOptions)?.Error;
        }
        catch (JsonException)
        {
            return null;
        }
    }

    private sealed record ErrorEnvelope(ErrorBody? Error);

    private sealed record ErrorBody(string? Code, string? Message, InnerErrorBody? InnerError);

    private sealed record InnerErrorBody([property: JsonPropertyName("request-id")] string? RequestId, string? Date);
}
