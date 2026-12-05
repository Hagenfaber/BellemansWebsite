namespace Brickhouse.Domain.Contact;

/// <summary>
/// The built-in notification, which applies while no notification template is stored, and the sample
/// request that previews and test e-mails are rendered with. There is no built-in automatic reply.
/// </summary>
public static class ContactEmailDefaults
{
    public const string NotificationSubject = "Nieuw contactbericht van {{name}}";

    /// <summary>Every detail on a line of its own, then the message.</summary>
    public const string NotificationHtml =
        "<p><strong>Naam:</strong> {{name}}</p>"
        + "<p><strong>E-mail:</strong> {{email}}</p>"
        + "<p><strong>Telefoon:</strong> {{phone}}</p>"
        + "<p><strong>Pagina:</strong> {{page}}</p>"
        + "<p><strong>Taal:</strong> {{language}}</p>"
        + "<p><strong>Tijdstip:</strong> {{time}}</p>"
        + "<p><strong>Bericht:</strong><br>{{message}}</p>";

    private static readonly ContactSubmission SampleSubmission = new(
        "Jan Peeters",
        "jan.peeters@example.com",
        "0470 12 34 56",
        "Hallo,\nIk had graag een offerte voor een nieuwe website.",
        "nl",
        "/contact");

    /// <summary>The made-up request that arrived at <paramref name="now"/>; never stored.</summary>
    public static ContactRequest SampleRequest(DateTime now)
    {
        var (result, request) = ContactRequest.Create(SampleSubmission, now);
        return result.IsSuccessful ? request : throw new InvalidOperationException($"The sample contact request is invalid: {result}");
    }
}
