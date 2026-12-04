using AwesomeAssertions;
using Brickhouse.Domain.Documents;

namespace Brickhouse.Domain.Tests.Documents;

public class SlugsTests
{
    [Theory]
    [InlineData("over", true)]
    [InlineData("over-ons-2", true)]
    [InlineData("", false)]
    [InlineData(null, false)]
    [InlineData("Over", false)]
    [InlineData("over--ons", false)]
    public void IsValid_AcceptsOneLowercaseSegment(string? slug, bool valid)
    {
        Slugs.IsValid(slug).Should().Be(valid);
    }

    [Theory]
    [InlineData("Over ons", "over-ons")]
    [InlineData("Één café, één thé!", "een-cafe-een-the")]
    [InlineData("  --Hello__World--  ", "hello-world")]
    [InlineData("Q&A 2025", "q-a-2025")]
    [InlineData("!!!", "")]
    [InlineData("", "")]
    public void FromTitle_IsLowercaseWithoutAccentsAndWithSingleHyphens(string title, string slug)
    {
        Slugs.FromTitle(title).Should().Be(slug);
    }

    [Fact]
    public void FromTitle_OfALongTitle_IsCutToTheMaximumLength()
    {
        Slugs.FromTitle(new string('a', 150)).Should().Be(new string('a', Slugs.MaxLength));
    }

    [Fact]
    public void FromTitle_CutAtAHyphen_DropsTheHyphen()
    {
        var slug = Slugs.FromTitle(new string('a', Slugs.MaxLength - 1) + " bcd");

        slug.Should().Be(new string('a', Slugs.MaxLength - 1));
        Slugs.IsValid(slug).Should().BeTrue();
    }
}
