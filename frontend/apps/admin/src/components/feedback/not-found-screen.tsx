import { Button } from '@brickhouse/ui/ui/button';
import { Link } from '@tanstack/react-router';
import { APP_TEXT } from '@/lib/ui-text';
import { StatusScreen } from './status-screen';

export const NotFoundScreen = () => (
    <StatusScreen title={APP_TEXT.errors.notFoundTitle} description={APP_TEXT.errors.notFoundDescription}>
        <Button asChild>
            <Link to="/">{APP_TEXT.errors.backToDashboard}</Link>
        </Button>
    </StatusScreen>
);
