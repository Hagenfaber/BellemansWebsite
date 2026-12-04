using Brickhouse.Domain.Publishing;

namespace Brickhouse.Domain.Activity;

/// <summary>Records what happened; saved with the rest of the change.</summary>
public sealed class ActivityLog(IActivityRepository repository)
{
    public const int MaxListed = 200;

    public void Record(string action, ActivityTarget target, Edit edit) =>
        repository.Save(ActivityEntry.Create(action, target, edit));
}
