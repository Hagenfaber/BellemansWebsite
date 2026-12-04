import { useSite } from '@/lib/site/site-context';
import type { ContactFormStatus } from '../hooks/use-contact-form';
import type { ContactFormTexts } from '../types';
import { toMailtoHref, toTelephoneHref } from '../utils/contact-links';

type ContactFormFeedbackProps = {
    status: ContactFormStatus;
    texts: ContactFormTexts;
};

const ERROR_CLASSES = 'p-4 bg-red-100 text-red-800 rounded-lg';

/** The confirmation or error under the form; a failure offers the practice's email and phone instead. */
export const ContactFormFeedback = ({ status, texts }: ContactFormFeedbackProps) => {
    const { globals } = useSite();

    switch (status.kind) {
        case 'sent':
            return (
                <div role="status" className="p-4 bg-green-100 text-green-800 rounded-lg">
                    {texts.successMessage}
                </div>
            );
        case 'rate-limited':
            return (
                <div role="alert" className={ERROR_CLASSES}>
                    {texts.rateLimitMessage}
                </div>
            );
        case 'failed':
            return (
                <div role="alert" className={ERROR_CLASSES}>
                    <p>{texts.errorMessage}</p>
                    <p className="mt-2">
                        {texts.directContactText}{' '}
                        <a href={toMailtoHref(globals.contactEmail)} className="underline">
                            {globals.contactEmail}
                        </a>
                        {' · '}
                        <a href={toTelephoneHref(globals.contactPhone)} className="underline">
                            {globals.contactPhone}
                        </a>
                    </p>
                </div>
            );
        default:
            return null;
    }
};
