import { Button } from '@brickhouse/ui/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@brickhouse/ui/ui/dialog';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { APP_TEXT } from '@/lib/ui-text';
import { useSaveRedirect } from '../hooks/use-save-redirect';
import { DEFAULT_REDIRECT_STATUS } from '../utils/redirect-rules';
import { REDIRECTS_TEXT } from '../utils/redirects-text';
import type { RedirectFormValues } from '../utils/validate-redirect';
import { RedirectForm } from './redirect-form';

const EMPTY_REDIRECT: RedirectFormValues = { fromPath: '', toPath: '', statusCode: DEFAULT_REDIRECT_STATUS };

export const AddRedirectDialog = () => {
    const [open, setOpen] = useState(false);
    const { submit, serverErrors, clearServerErrors } = useSaveRedirect(undefined, () => setOpen(false));
    const text = REDIRECTS_TEXT.add;

    const changeOpen = (next: boolean) => {
        clearServerErrors();
        setOpen(next);
    };

    return (
        <Dialog open={open} onOpenChange={changeOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus aria-hidden="true" />
                    {text.open}
                </Button>
            </DialogTrigger>
            <DialogContent closeLabel={APP_TEXT.common.close}>
                <DialogHeader>
                    <DialogTitle>{text.title}</DialogTitle>
                    <DialogDescription>{text.description}</DialogDescription>
                </DialogHeader>
                <RedirectForm
                    initialValues={EMPTY_REDIRECT}
                    submitLabel={text.submit}
                    submittingLabel={text.submitting}
                    onSubmit={submit}
                    serverErrors={serverErrors}
                    onEdit={clearServerErrors}
                    onCancel={() => changeOpen(false)}
                />
            </DialogContent>
        </Dialog>
    );
};
