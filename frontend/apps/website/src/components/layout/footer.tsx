import { useSite } from '@/lib/site/site-context';
import { Logo } from './logo';
import { NavigationLinks } from './navigation-links';

export const Footer = () => {
    const { globals } = useSite();

    return (
        <footer className="bg-site-primary text-white py-8">
            <div className="container mx-auto px-4">
                <div className="flex flex-col md:flex-row justify-between items-center">
                    <div className="flex-1 mb-4 md:mb-0 flex flex-col gap-2">
                        <h3 className="text-2xl font-bold text-site-accent text-center">
                            <Logo />
                        </h3>
                        <p className="text-sm text-site-muted">{globals.footerTagline}</p>
                    </div>
                    <nav className="flex-2 flex flex-col sm:flex-row justify-center items-center space-x-4 mb-4 md:mb-0">
                        <NavigationLinks />
                    </nav>
                    <div className="flex-1 text-sm text-site-muted">{globals.footerCopyright}</div>
                </div>
            </div>
        </footer>
    );
};
