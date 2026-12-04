using System.Data.Common;
using System.Diagnostics.CodeAnalysis;
using Npgsql;

namespace Shared.Database;

/// <summary>
/// Connection options applied to every Postgres connection string before Npgsql opens it.
/// <c>GSS Encryption Mode</c> defaults to <c>Prefer</c> in Npgsql 10, so each new physical connection
/// first probes Kerberos session encryption by loading <c>libgssapi_krb5.so.2</c>, which the aspnet
/// runtime image lacks. Nothing here uses Kerberos, so the probe is switched off unless the
/// connection string sets the mode itself.
/// </summary>
public static class NpgsqlConnectionDefaults
{
    private const string GssEncryptionModeKeyword = "GSS Encryption Mode";

    /// <summary>Returns a null or blank connection string unchanged, so a missing setting fails by name.</summary>
    [return: NotNullIfNotNull(nameof(connectionString))]
    public static string? Apply(string? connectionString) =>
        string.IsNullOrWhiteSpace(connectionString)
            ? connectionString
            : WithDefaults(new NpgsqlConnectionStringBuilder(connectionString)).ConnectionString;

    private static NpgsqlConnectionStringBuilder WithDefaults(NpgsqlConnectionStringBuilder builder)
    {
        if (!IsSet(builder, GssEncryptionModeKeyword))
        {
            builder.GssEncryptionMode = GssEncryptionMode.Disable;
        }

        return builder;
    }

    // NpgsqlConnectionStringBuilder.ContainsKey answers whether a keyword is known, not whether it was
    // set; its ConnectionString lists only the keys that were set, so presence is read there.
    private static bool IsSet(NpgsqlConnectionStringBuilder builder, string canonicalKeyword) =>
        new DbConnectionStringBuilder { ConnectionString = builder.ConnectionString }.ContainsKey(canonicalKeyword);
}
