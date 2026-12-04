using System.ComponentModel;
using System.Diagnostics;
using System.Text.Json.Serialization;
using Brickhouse.Domain.Site;

namespace Brickhouse.Public.Api.Controllers.Site.Models;

/// <summary>What a path is: a page to render or a redirect to follow. A path that is neither answers 404.</summary>
[JsonPolymorphic(TypeDiscriminatorPropertyName = "kind")]
[JsonDerivedType(typeof(PageRouteResolution), PageRouteResolution.Kind)]
[JsonDerivedType(typeof(RedirectRouteResolution), RedirectRouteResolution.Kind)]
public abstract class RouteResolution
{
    public static RouteResolution Map(Domain.Site.RouteOutcome resolution) => resolution switch
    {
        Domain.Site.RouteOutcome.ToPage page => new PageRouteResolution { Language = page.Language, Page = ResolvedPage.Map(page.Page) },
        Domain.Site.RouteOutcome.ToRedirect redirect => new RedirectRouteResolution { Location = redirect.Location, StatusCode = redirect.StatusCode },
        _ => throw new UnreachableException("A route that resolves to nothing has no body."),
    };
}

public sealed class PageRouteResolution : RouteResolution
{
    public const string Kind = "page";

    public required string Language { get; init; }
    public required ResolvedPage Page { get; init; }
}

public sealed class RedirectRouteResolution : RouteResolution
{
    public const string Kind = "redirect";

    [Description("The site-relative path to redirect to.")]
    public required string Location { get; init; }

    [Description("301 (permanent) or 302 (temporary).")]
    public required int StatusCode { get; init; }
}
