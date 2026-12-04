import { toast } from 'sonner';
import { useServerErrors } from '@/components/form';
import type { FieldErrors } from '@/lib/api/problem-details';
import { useCreateRedirectMutation } from '../api/use-create-redirect-mutation';
import { useUpdateRedirectMutation } from '../api/use-update-redirect-mutation';
import type { Redirect } from '../types';
import { REDIRECT_VALIDATION_MESSAGES, REDIRECTS_TEXT } from '../utils/redirects-text';
import type { RedirectFormValues } from '../utils/validate-redirect';

type UseSaveRedirectReturn = {
    submit: (input: RedirectFormValues) => Promise<void>;
    serverErrors: FieldErrors;
    clearServerErrors: () => void;
};

/**
 * Adds a redirect, or changes `redirect` when given. On success toasts the saved (normalised) paths and
 * calls `onSaved`; on a 400/409 keeps the form open with the errors on their fields.
 */
export const useSaveRedirect = (redirect: Redirect | undefined, onSaved: () => void): UseSaveRedirectReturn => {
    const create = useCreateRedirectMutation();
    const update = useUpdateRedirectMutation();
    const server = useServerErrors(REDIRECT_VALIDATION_MESSAGES);

    const save = (input: RedirectFormValues): Promise<Redirect> => {
        if (redirect) {
            return update.mutateAsync({ id: redirect.id, ...input });
        }

        return create.mutateAsync(input);
    };

    const submit = async (input: RedirectFormValues) => {
        server.clear();
        try {
            const saved = await save(input);
            const done = redirect ? REDIRECTS_TEXT.edit.done : REDIRECTS_TEXT.add.done;
            toast.success(done(saved.fromPath, saved.toPath));
            onSaved();
        } catch (error) {
            server.capture(error);
        }
    };

    return { submit, serverErrors: server.errors, clearServerErrors: server.clear };
};
