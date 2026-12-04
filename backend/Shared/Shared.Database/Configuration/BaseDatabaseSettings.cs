namespace Shared.Database.Configuration;

public class BaseDatabaseSettings
{
    /// <summary>Logs every query with its parameter values to the console. Local debugging only.</summary>
    public bool EnableQueryLogging { get; set; }
}
