namespace Shared.Api.Middlewares;

/// <summary>Bypasses the automatic database transaction for the decorated endpoint.</summary>
[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method, Inherited = true, AllowMultiple = false)]
public sealed class SkipTransactionAttribute : Attribute;
