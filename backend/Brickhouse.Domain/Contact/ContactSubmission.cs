namespace Brickhouse.Domain.Contact;

/// <summary>What a visitor sent through the contact form; <see cref="ContactSubmissionValidation"/> checks it.</summary>
/// <param name="Phone">Optional; blank reads as none.</param>
/// <param name="Language">The code of the language the visitor read the site in.</param>
/// <param name="PagePath">The site path of the page the form was on.</param>
public sealed record ContactSubmission(
    string? Name, string? Email, string? Phone, string? Message, string? Language, string? PagePath);
