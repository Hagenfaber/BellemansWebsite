import { Button } from '@brickhouse/ui/ui/button';
import { buildLoginHref } from '@/lib/auth/bff-endpoints';
import { currentReturnUrl, resetLoginAttempts } from '@/lib/auth/login-redirect';
import { APP_TEXT } from '@/lib/ui-text';
import { StatusScreen } from './status-screen';

/**
 * Shown when automatic logins keep coming back without a session. The button is the user retrying by
 * hand, so it starts a fresh attempt budget rather than going through the loop guard.
 */
export const LoginLoopScreen = () => {
    const retry = () => {
        resetLoginAttempts();
        window.location.assign(buildLoginHref(currentReturnUrl()));
    };

    return (
        <StatusScreen title={APP_TEXT.session.loginLoopTitle} description={APP_TEXT.session.loginLoopDescription}>
            <Button onClick={retry}>{APP_TEXT.session.signInAgain}</Button>
        </StatusScreen>
    );
};
