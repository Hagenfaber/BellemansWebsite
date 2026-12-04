import type { LucideIcon } from 'lucide-react';
import type { PropsWithChildren } from 'react';

type ContactDetailProps = PropsWithChildren<{
    icon: LucideIcon;
    label: string;
}>;

/** One column of the contact hero: an icon, a label and the detail itself. */
export const ContactDetail = ({ children, icon: Icon, label }: ContactDetailProps) => (
    <div className="flex flex-col items-center">
        <div className="bg-site-accent p-4 rounded-full mb-4">
            <Icon className="h-6 w-6 text-site-primary" />
        </div>
        <h3 className="text-lg font-semibold mb-2">{label}</h3>
        {children}
    </div>
);
