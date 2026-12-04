using System.Net.Http.Json;
using System.Text.Json;

namespace Brickhouse.Admin.Api.Tests.Infrastructure;

/// <summary>
/// Reads response bodies as raw JSON, so the tests check the wire names of the contract
/// (<c>translatedCount</c>, <c>validationKeys</c>) rather than a C# type that could share a typo.
/// </summary>
public static class HttpResponseJson
{
    public static async Task<JsonElement> ReadJsonAsync(this HttpResponseMessage response) =>
        await response.Content.ReadFromJsonAsync<JsonElement>();

    public static IReadOnlyList<string> ValidationKeys(this JsonElement problem) =>
        [.. problem.GetProperty("validationKeys").EnumerateArray().Select(key => key.GetString()!)];

    public static JsonElement Single(this JsonElement array, string property, string value) =>
        array.EnumerateArray().Single(item => item.GetProperty(property).GetString() == value);
}
