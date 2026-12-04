using AwesomeAssertions;
using Brickhouse.Infrastructure.Translation;

namespace Brickhouse.Infrastructure.Tests.Translation;

public class DeepLMarkdownTests
{
    [Theory]
    [InlineData("Gewone tekst.", "Gewone tekst.")]
    [InlineData("A & B < C > D", "A &amp; B &lt; C &gt; D")]
    [InlineData("Gebruik `npm <run>` nu", "Gebruik <x>`npm &lt;run&gt;`</x> nu")]
    [InlineData("Zie [de site](https://example.com/over \"Over ons\").", "Zie [de site<x>](https://example.com/over \"Over ons\")</x>.")]
    [InlineData("![Een foto](/media/foto.webp)", "![Een foto<x>](/media/foto.webp)</x>")]
    [InlineData("Mail <info@example.com> of <https://example.com>", "Mail <x>&lt;info@example.com&gt;</x> of <x>&lt;https://example.com&gt;</x>")]
    [InlineData("Bezoek https://example.com/contact vandaag", "Bezoek <x>https://example.com/contact</x> vandaag")]
    [InlineData("Regel<br>twee", "Regel<x>&lt;br&gt;</x>twee")]
    [InlineData("## Titel", "<x>## </x>Titel")]
    [InlineData("> Citaat", "<x>&gt; </x>Citaat")]
    [InlineData("- een\n- twee", "<x>- </x>een\n<x>- </x>twee")]
    [InlineData("  * genest", "<x>  * </x>genest")]
    [InlineData("1. eerst\n2) dan", "<x>1. </x>eerst\n<x>2) </x>dan")]
    [InlineData("[site]: https://example.com", "<x>[site]: https://example.com</x>")]
    [InlineData("**Vet** en *schuin*", "**Vet** en *schuin*")]
    public void Protect_WrapsMarkdownSyntaxInIgnoreTagsAndEscapesTheRest(string markdown, string expected)
    {
        DeepLMarkdown.Protect(markdown).Should().Be(expected);
    }

    [Fact]
    public void Protect_FencedCodeBlock_IsIgnoredAsAWhole()
    {
        const string markdown = "Voorbeeld:\n\n```html\n<p>Hallo & dag</p>\n```\n\nEinde";

        DeepLMarkdown.Protect(markdown).Should().Be(
            "Voorbeeld:\n\n<x>```html\n&lt;p&gt;Hallo &amp; dag&lt;/p&gt;\n```</x>\n\nEinde");
    }

    [Fact]
    public void Protect_TildeFence_IsIgnoredAsAWhole()
    {
        DeepLMarkdown.Protect("~~~\ncode\n~~~").Should().Be("<x>~~~\ncode\n~~~</x>");
    }

    [Theory]
    [InlineData("Gewone tekst & meer")]
    [InlineData("# Titel\n\nTekst met **vet**, `code`, [link](https://x.be/a_b?c=d&e=f) en <https://x.be>.\n\n- een\n- twee\n\n```\n<raw> & co\n```")]
    [InlineData("Letterlijk &amp; en &lt;x&gt; blijven staan")]
    [InlineData("Een <x>tag</x> van de auteur")]
    public void Restore_OfAnUntranslatedProtect_GivesTheMarkdownBack(string markdown)
    {
        DeepLMarkdown.Restore(DeepLMarkdown.Protect(markdown)).Should().Be(markdown);
    }

    [Fact]
    public void Restore_DecodesTheEntitiesDeepLMayWrite()
    {
        DeepLMarkdown.Restore("Tom &amp; Jerry&apos;s &quot;huis&quot; &lt;3").Should().Be("Tom & Jerry's \"huis\" <3");
    }
}
