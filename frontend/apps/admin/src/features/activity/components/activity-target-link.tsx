import { Link } from '@tanstack/react-router';
import type { ActivityTarget } from '../utils/activity-target';

type ActivityTargetLinkProps = {
    target: ActivityTarget;
};

const LINK_CLASSES =
    'font-medium text-primary underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

/** The entry's target: a link where the user can open it, plain text otherwise. */
export const ActivityTargetLink = ({ target }: ActivityTargetLinkProps) => {
    const { label, link } = target;
    if (!link) {
        return <span className="font-medium text-primary">{label}</span>;
    }

    if (link.to === '/pages/$pageId') {
        return (
            <Link to="/pages/$pageId" params={{ pageId: link.pageId }} className={LINK_CLASSES}>
                {label}
            </Link>
        );
    }

    return (
        <Link to={link.to} className={LINK_CLASSES}>
            {label}
        </Link>
    );
};
