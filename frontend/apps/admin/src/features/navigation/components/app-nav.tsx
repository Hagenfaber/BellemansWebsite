import { Link } from '@tanstack/react-router';
import { useAuth } from '@/lib/auth/use-auth';
import { visibleSections } from '../utils/nav-sections';
import { NAVIGATION_TEXT } from '../utils/navigation-text';
import { NAV_HEADING_CLASSES, type NavTone, navLinkClasses } from './nav-link-classes';

type AppNavProps = {
    tone: NavTone;
    /** Called after a link is followed, e.g. to close the mobile menu. */
    onNavigate?: () => void;
};

/** The main navigation: the dashboard, the website's content, and what the user's role allows besides. */
export const AppNav = ({ tone, onNavigate }: AppNavProps) => {
    const { can } = useAuth();

    return (
        <nav aria-label={NAVIGATION_TEXT.mainMenu}>
            {visibleSections(can).map((section) => (
                <section key={section.id} aria-labelledby={section.heading ? `nav-${section.id}` : undefined}>
                    {section.heading && (
                        <h2 id={`nav-${section.id}`} className={NAV_HEADING_CLASSES[tone]}>
                            {section.heading}
                        </h2>
                    )}
                    <ul className="space-y-0.5">
                        {section.links.map((link) => (
                            <li key={link.to}>
                                <Link
                                    to={link.to}
                                    activeOptions={{ exact: link.exact === true }}
                                    className={navLinkClasses(tone)}
                                    onClick={onNavigate}
                                >
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </nav>
    );
};
