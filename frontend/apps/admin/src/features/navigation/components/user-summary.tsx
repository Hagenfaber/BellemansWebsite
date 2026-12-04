import { useAuth } from '@/lib/auth/use-auth';
import { APP_TEXT } from '@/lib/ui-text';
import { roleLabel } from '../utils/role-label';

/** Who is signed in, and as what. */
export const UserSummary = () => {
    const { session } = useAuth();

    return (
        <p className="hidden text-right text-sm leading-tight sm:block">
            <span className="sr-only">{APP_TEXT.session.signedInAs} </span>
            <span className="block font-medium text-primary-foreground">{session.name}</span>
            <span className="block text-xs text-primary-foreground/70">{roleLabel(session.roles)}</span>
        </p>
    );
};
