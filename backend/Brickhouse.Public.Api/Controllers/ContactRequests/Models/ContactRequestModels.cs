using System.ComponentModel;
using Brickhouse.Domain.Contact;

namespace Brickhouse.Public.Api.Controllers.ContactRequests.Models;

/// <summary>
/// The contact form as the website posts it. Every text is nullable so that an empty or missing value
/// reaches the domain validation and comes back as its <c>contact.&lt;field&gt;.required</c> key, not as a
/// model-binding error without keys.
/// </summary>
public class ContactRequestBody
{
    [Description("The visitor's name, 1 to 200 characters.")]
    public required string? Name { get; init; }

    [Description("The visitor's email address, at most 320 characters; the notification's Reply-To.")]
    public required string? Email { get; init; }

    [Description("Optional phone number, at most 50 characters; blank means none.")]
    public string? Phone { get; init; }

    [Description("The message, 1 to 5000 characters.")]
    public required string? Message { get; init; }

    [Description("The code of the language the visitor read the site in, such as nl.")]
    public required string? Language { get; init; }

    [Description("The path of the page the form was on, such as /contact.")]
    public required string? PagePath { get; init; }

    [Description("Honeypot: hidden from people and left empty by them. A filled-in value is answered 202 and dropped.")]
    public string? Website { get; init; }

    public bool HasHoneypotValue() => !string.IsNullOrWhiteSpace(Website);

    public ContactSubmission ToSubmission() => new(Name, Email, Phone, Message, Language, PagePath);
}

public class ContactRequestAccepted
{
    [Description("The stored request's id, for support questions.")]
    public required Guid Id { get; init; }
}
