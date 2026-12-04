import { useForm } from '@tanstack/react-form';
import { useState } from 'react';
import { useSite } from '@/lib/site/site-context';
import { EMPTY_CONTACT_REQUEST, submitContactRequest } from '../api/send-contact-request';
import type { ContactSubmitResult } from '../utils/contact-response';

export type ContactFormStatus = { kind: 'idle' } | { kind: 'submitting' } | ContactSubmitResult;

const IDLE: ContactFormStatus = { kind: 'idle' };
const FAILED: ContactFormStatus = { kind: 'failed' };

/** The contact form's fields and the state of its last submission; sent forms are cleared. */
export const useContactForm = () => {
    const { site, page } = useSite();
    const [status, setStatus] = useState<ContactFormStatus>(IDLE);

    const form = useForm({
        defaultValues: EMPTY_CONTACT_REQUEST,
        onSubmit: async ({ value, formApi }) => {
            setStatus({ kind: 'submitting' });
            try {
                const result = await submitContactRequest({
                    data: { ...value, language: site.language, pagePath: page?.path ?? '/' },
                });
                setStatus(result);
                if (result.kind === 'sent') {
                    formApi.reset();
                }
            } catch {
                setStatus(FAILED);
            }
        },
    });

    return { form, status };
};
