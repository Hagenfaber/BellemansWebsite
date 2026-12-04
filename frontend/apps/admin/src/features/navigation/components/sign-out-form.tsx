import { Button } from '@brickhouse/ui/ui/button';
import { LogOut } from 'lucide-react';
import { BFF_ENDPOINTS } from '@/lib/auth/bff-endpoints';
import { APP_TEXT } from '@/lib/ui-text';

/**
 * A full-page form post to the BFF, which ends the local and the Keycloak session and returns to `/`.
 * Not an /api call, so it needs no CSRF header: the SameSite=Lax cookie only travels same-site.
 */
export const SignOutForm = () => (
    <form method="post" action={BFF_ENDPOINTS.logout}>
        <Button
            type="submit"
            variant="outline"
            size="sm"
            className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-accent hover:text-primary focus-visible:ring-accent"
        >
            <LogOut aria-hidden="true" />
            {APP_TEXT.session.signOut}
        </Button>
    </form>
);
