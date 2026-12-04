import { Button } from '@brickhouse/ui/ui/button';
import type { ErrorComponentProps } from '@tanstack/react-router';
import { LoginLoopError } from '@/lib/auth/authenticated-context';
import { APP_TEXT } from '@/lib/ui-text';
import { LoginLoopScreen } from './login-loop-screen';
import { StatusScreen } from './status-screen';

/** The router's error page: a refused login loop gets its own retry, anything else a way back. */
export const RouteErrorScreen = ({ error }: ErrorComponentProps) => {
    if (error instanceof LoginLoopError) {
        return <LoginLoopScreen />;
    }

    return (
        <StatusScreen
            title={APP_TEXT.errors.unexpectedTitle}
            description={error instanceof Error ? error.message : undefined}
        >
            <Button asChild>
                <a href="/">{APP_TEXT.errors.backToDashboard}</a>
            </Button>
        </StatusScreen>
    );
};
