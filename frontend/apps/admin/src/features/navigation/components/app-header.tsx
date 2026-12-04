import { Link } from '@tanstack/react-router';
import { MobileNav } from './mobile-nav';
import { SignOutForm } from './sign-out-form';
import { SiteIdentity } from './site-identity';
import { UiLanguageSwitch } from './ui-language-switch';
import { UserSummary } from './user-summary';

/** The bar on every page: the site's identity, the mobile menu, the user and sign out. */
export const AppHeader = () => (
    <header className="bg-primary text-primary-foreground shadow-sm">
        <div className="mx-auto flex h-16 max-w-screen-2xl items-center gap-3 px-4">
            <MobileNav />
            <Link
                to="/"
                className="flex items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
                <SiteIdentity />
            </Link>
            <div className="ml-auto flex items-center gap-4">
                <UiLanguageSwitch />
                <UserSummary />
                <SignOutForm />
            </div>
        </div>
    </header>
);
