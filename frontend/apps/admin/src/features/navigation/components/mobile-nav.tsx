import { Button } from '@brickhouse/ui/ui/button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@brickhouse/ui/ui/sheet';
import { Menu } from 'lucide-react';
import { useState } from 'react';
import { NAVIGATION_TEXT } from '../utils/navigation-text';
import { AppNav } from './app-nav';

/** The navigation in a slide-in panel, below the large breakpoint where the sidebar is hidden. */
export const MobileNav = () => {
    const [open, setOpen] = useState(false);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="text-primary-foreground hover:bg-white/10 hover:text-primary-foreground focus-visible:ring-accent lg:hidden"
                >
                    <Menu aria-hidden="true" />
                    <span className="sr-only">{NAVIGATION_TEXT.openMenu}</span>
                </Button>
            </SheetTrigger>
            <SheetContent side="left" closeLabel={NAVIGATION_TEXT.closeMenu} aria-describedby={undefined}>
                <SheetTitle className="text-primary-foreground">{NAVIGATION_TEXT.mainMenu}</SheetTitle>
                <div className="mt-4">
                    <AppNav tone="dark" onNavigate={() => setOpen(false)} />
                </div>
            </SheetContent>
        </Sheet>
    );
};
