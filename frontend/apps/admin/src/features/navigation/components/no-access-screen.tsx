import { StatusScreen } from '@/components/feedback';
import { APP_TEXT } from '@/lib/ui-text';
import { SignOutForm } from './sign-out-form';

/** Signed in, but with neither content role: every API call would be a 403. */
export const NoAccessScreen = () => (
    <StatusScreen title={APP_TEXT.session.noAccessTitle} description={APP_TEXT.session.noAccessDescription}>
        <div className="rounded-md bg-primary p-2">
            <SignOutForm />
        </div>
    </StatusScreen>
);
