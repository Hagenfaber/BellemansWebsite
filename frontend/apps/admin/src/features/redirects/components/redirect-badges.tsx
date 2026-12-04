import { Badge } from '@brickhouse/ui/ui/badge';
import type { Redirect } from '../types';
import { redirectStatusLabel } from '../utils/redirect-status-label';
import { REDIRECTS_TEXT } from '../utils/redirects-text';

type RedirectBadgesProps = {
    redirect: Pick<Redirect, 'statusCode' | 'automatic'>;
};

/** Permanent (301) or temporary (302), and "Automatisch" for a redirect the system created. */
export const RedirectBadges = ({ redirect }: RedirectBadgesProps) => (
    <span className="inline-flex flex-wrap gap-1.5">
        <Badge variant="outline">{redirectStatusLabel(redirect.statusCode)}</Badge>
        {redirect.automatic && (
            <Badge variant="accent" title={REDIRECTS_TEXT.badges.automaticHint}>
                {REDIRECTS_TEXT.badges.automatic}
            </Badge>
        )}
    </span>
);
