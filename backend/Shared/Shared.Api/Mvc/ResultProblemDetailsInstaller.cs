using Microsoft.Extensions.DependencyInjection;
using Shared.Api.ExceptionHandlers;
using Shared.Api.Translations;

namespace Shared.Api.Mvc;

public static class ResultProblemDetailsInstaller
{
    /// <summary>
    /// Registers ProblemDetails, the <see cref="ResultExceptionHandler"/> and the translator that
    /// formats validation messages. Without the pair, <c>ThrowIfFailure()</c> in a controller is a 500
    /// with no validation message. The host still calls <c>app.UseExceptionHandler()</c>.
    /// </summary>
    public static IServiceCollection AddResultProblemDetails(
        this IServiceCollection services,
        IReadOnlyDictionary<string, string> messageTemplates)
    {
        services.AddProblemDetails();
        services.AddSingleton<ITranslator>(new MessageTemplateTranslator(messageTemplates));
        services.AddSingleton<ResultProblemDetailsFactory>();
        services.AddExceptionHandler<ResultExceptionHandler>();
        return services;
    }
}
