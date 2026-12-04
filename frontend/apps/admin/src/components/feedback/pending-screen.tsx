import { APP_TEXT } from '@/lib/ui-text';

/** While the session loads, or while the browser is on its way to the login. Prerendered in the default UI language. */
export const PendingScreen = () => (
    <div
        role="status"
        suppressHydrationWarning
        className="flex min-h-screen items-center justify-center bg-background text-sm text-primary"
    >
        {APP_TEXT.common.loading}
    </div>
);
