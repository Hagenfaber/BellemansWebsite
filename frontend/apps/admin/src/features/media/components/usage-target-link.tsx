import { Link } from '@tanstack/react-router';
import type { MediaUsage } from '../types';

type UsageTargetLinkProps = {
    usage: MediaUsage;
};

const LINK_CLASSES =
    'font-medium text-primary underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

/**
 * Where the file is used, as a link: a page opens in the builder at the section that uses it, the
 * globals in their editor. A page without an id (never expected) stays plain text.
 */
export const UsageTargetLink = ({ usage }: UsageTargetLinkProps) => {
    if (usage.targetType === 'globals') {
        return (
            <Link to="/globals" className={LINK_CLASSES}>
                {usage.targetLabel}
            </Link>
        );
    }

    if (!usage.targetId) {
        return <span className="font-medium text-primary">{usage.targetLabel}</span>;
    }

    return (
        <Link
            to="/pages/$pageId"
            params={{ pageId: usage.targetId }}
            search={{ section: usage.sectionId ?? undefined }}
            className={LINK_CLASSES}
        >
            {usage.targetLabel}
        </Link>
    );
};
