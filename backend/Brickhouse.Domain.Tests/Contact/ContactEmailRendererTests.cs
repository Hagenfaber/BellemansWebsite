using AwesomeAssertions;
using Brickhouse.Domain.Contact;
using Brickhouse.Domain.Tests.Fixtures;

namespace Brickhouse.Domain.Tests.Contact;

public class ContactEmailRendererTests
{
    private static readonly ContactRequest Request = ContactFixtures.Request(ContactFixtures.Submission with
    {
        Name = "Zelda <b>& co</b>",
        Message = "Eerste regel\r\nTweede <i>regel</i>\nDerde",
        Phone = null,
    });

    [Fact]
    public void Render_Html_EncodesEveryValueAndBreaksTheMessagesLines()
    {
        var rendered = Render("", "<p>{{name}}</p><p>{{message}}</p><p>{{email}} {{time}} {{page}} {{language}}</p>");

        rendered.Html.Should().Be(
            "<p>Zelda &lt;b&gt;&amp; co&lt;/b&gt;</p>"
            + "<p>Eerste regel<br>Tweede &lt;i&gt;regel&lt;/i&gt;<br>Derde</p>"
            + "<p>jan.peeters@example.com 04/12/2026 13:00 /contact nl</p>");
    }

    [Fact]
    public void Render_EmptyPhone_IsAnEmptyString()
    {
        Render("{{phone}}", "<p>[{{phone}}]</p>").Should().Be(new ContactEmailContent("", "<p>[]</p>"));
    }

    [Fact]
    public void Render_WhitespaceInsideTheBraces_IsAllowed()
    {
        Render("{{ name }}", "{{\tpage  }}").Should().Be(new ContactEmailContent("Zelda <b>& co</b>", "/contact"));
    }

    [Fact]
    public void Render_Subject_IsPlainTextWithoutLineBreaks()
    {
        var rendered = Render("Van {{name}}: {{message}}\r\nBcc: x@example.com", "");

        rendered.Subject.Should().Be("Van Zelda <b>& co</b>: Eerste regel Tweede <i>regel</i> Derde Bcc: x@example.com");
        rendered.Subject.Should().NotContainAny("\r", "\n");
    }

    [Fact]
    public void Render_UnknownOrWrongCasePlaceholder_StaysAsItIs()
    {
        Render("{{Name}} {{naam}}", "{{ foo }}").Should().Be(new ContactEmailContent("{{Name}} {{naam}}", "{{ foo }}"));
    }

    [Fact]
    public void Render_AValueThatLooksLikeAPlaceholder_IsNotRenderedAgain()
    {
        var request = ContactFixtures.Request(ContactFixtures.Submission with { Name = "{{email}}" });

        ContactEmailRenderer.Render(new("{{name}}", "{{name}}"), request).Should().Be(new ContactEmailContent("{{email}}", "{{email}}"));
    }

    [Fact]
    public void UnknownPlaceholders_NamesEachUnknownOneOnceAsWritten()
    {
        ContactEmailRenderer.UnknownPlaceholders("{{name}} {{ naam }} {{Name}} {{ naam }} {{}} {single}")
            .Should().Equal("{{ naam }}", "{{Name}}", "{{}}");
    }

    [Fact]
    public void Placeholders_AreTheSevenNamesInOrder()
    {
        ContactEmailRenderer.Placeholders.Should().Equal("name", "email", "phone", "message", "time", "page", "language");
    }

    [Fact]
    public void DefaultNotification_RendersEveryDetail()
    {
        var rendered = ContactEmailRenderer.Render(
            new(ContactEmailDefaults.NotificationSubject, ContactEmailDefaults.NotificationHtml), ContactFixtures.Request());

        rendered.Subject.Should().Be("Nieuw contactbericht van Jan Peeters");
        rendered.Html.Should().Be(
            "<p><strong>Naam:</strong> Jan Peeters</p><p><strong>E-mail:</strong> jan.peeters@example.com</p>"
            + "<p><strong>Telefoon:</strong> +32 470 12 34 56</p><p><strong>Pagina:</strong> /contact</p>"
            + "<p><strong>Taal:</strong> nl</p><p><strong>Tijdstip:</strong> 04/12/2026 13:00</p>"
            + "<p><strong>Bericht:</strong><br>Ik wil graag een afspraak.</p>");
        DomainFixtures.Now.Kind.Should().Be(DateTimeKind.Utc);
    }

    private static ContactEmailContent Render(string subject, string html) =>
        ContactEmailRenderer.Render(new ContactEmailContent(subject, html), Request);
}
