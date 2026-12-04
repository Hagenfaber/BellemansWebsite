import { cn } from '@brickhouse/ui/utils';
import type { Issue } from '../types';

type FieldIssuesProps = {
    id: string;
    issues: readonly Issue[];
};

/** A field's findings: errors in red (a save refuses them), warnings in amber (they block publishing). */
export const FieldIssues = ({ id, issues }: FieldIssuesProps) => {
    if (issues.length === 0) {
        return null;
    }

    return (
        <ul id={id} className="space-y-0.5 text-xs">
            {issues.map((issue) => (
                <li
                    key={`${issue.path}-${issue.code}`}
                    className={cn(issue.severity === 'error' ? 'text-destructive' : 'text-amber-700')}
                >
                    {issue.message}
                </li>
            ))}
        </ul>
    );
};
