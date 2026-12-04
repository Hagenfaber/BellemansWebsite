using AwesomeAssertions;
using Brickhouse.Domain.Activity;
using Brickhouse.Domain.Tests.Fixtures;

namespace Brickhouse.Domain.Tests.Activity;

public class ActivityLogTests
{
    [Fact]
    public void Record_SavesWhoDidWhatToWhichTarget()
    {
        var repository = new InMemoryActivityRepository();
        var pageId = Guid.CreateVersion7();

        new ActivityLog(repository).Record(
            ActivityActions.PagePublished, new ActivityTarget(ActivityTargets.Page, pageId, "Over ons"), DomainFixtures.Edit());

        var entry = repository.Items.Should().ContainSingle().Which;
        entry.Should().BeEquivalentTo(new
        {
            At = DomainFixtures.Now,
            User = DomainFixtures.Editor,
            Action = ActivityActions.PagePublished,
            TargetType = ActivityTargets.Page,
            TargetId = (Guid?)pageId,
            TargetLabel = "Over ons",
        });
        entry.Id.Version.Should().Be(7);
    }

    [Fact]
    public void ActivityActions_All_ListsEveryActionOnce()
    {
        var declared = typeof(ActivityActions).GetFields()
            .Where(field => field.IsLiteral)
            .Select(field => (string)field.GetRawConstantValue()!);

        ActivityActions.All.Should().OnlyHaveUniqueItems().And.BeEquivalentTo(declared);
    }
}
