import type { PropsWithChildren } from 'react';
import { RequiredMarker } from './required-marker';

type ContactFieldLabelProps = PropsWithChildren<{
    htmlFor: string;
    required?: boolean;
}>;

export const ContactFieldLabel = ({ children, htmlFor, required }: ContactFieldLabelProps) => (
    <label htmlFor={htmlFor} className="block text-sm font-medium text-site-text mb-2">
        {children}
        {required && (
            <>
                {' '}
                <RequiredMarker />
            </>
        )}
    </label>
);
