import { Sheet, SheetContent, SheetTrigger } from '@brickhouse/ui/ui/sheet';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useSite } from '@/lib/site/site-context';
import { LanguageSwitcher } from './language-switcher';
import { Logo } from './logo';
import { NavigationLinks } from './navigation-links';

export const Navigation = () => {
    const { globals } = useSite();
    const [navOpen, setNavOpen] = useState(false);

    return (
        <header className="bg-site-primary text-white p-4">
            <div className="container mx-auto flex justify-between items-center">
                <div className="text-2xl font-bold text-site-accent">
                    <Logo />
                </div>
                <nav className="hidden md:flex space-x-4">
                    <NavigationLinks />
                    <LanguageSwitcher />
                </nav>

                <Sheet open={navOpen} onOpenChange={setNavOpen}>
                    <SheetTrigger asChild>
                        <button type="button" className="md:hidden" onClick={() => setNavOpen(!navOpen)}>
                            {navOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </SheetTrigger>
                    <SheetContent closeLabel={globals.menuCloseLabel}>
                        <div className={'flex flex-col'}>
                            <NavigationLinks onNavigate={() => setNavOpen(false)} />
                            <LanguageSwitcher className="px-2" onNavigate={() => setNavOpen(false)} />
                        </div>
                    </SheetContent>
                </Sheet>
            </div>
        </header>
    );
};
