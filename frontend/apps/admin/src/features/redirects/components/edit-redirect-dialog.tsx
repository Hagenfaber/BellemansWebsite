import { Button } from '@brickhouse/ui/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@brickhouse/ui/ui/dialog';
import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { APP_TEXT } from '@/lib/ui-text';
import { useSaveRedirect } from '../hooks/use-save-redirect';
import type { Redirect } from '../types';
import { REDIRECTS_TEXT } from '../utils/redirects-text';
import { RedirectForm } from './redirect-form';

type EditRedirectDialogProps = {
    redirect: Redirect;
};

export const EditRedirectDialog = ({ redirect }: EditRedirectDialogProps) => {
    const [open, setOpen] = useState(false);
    const { submit, serverErrors, clearServerErrors } = useSaveRedirect(redirect, () => setOpen(false));
    const text = REDIRECTS_TEXT.edit;
    const { fromPath, toPath, statusCode } = redirect;

    const changeOpen = (next: boolean) => {
        clearServerErrors();
        setOpen(next);
    };

    return (
        <Dialog open={open} onOpenChange={changeOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" aria-label={text.open(fromPath)}>
                    <Pencil aria-hidden="true" />
                    {text.action}
                </Button>
            </DialogTrigger>
            <DialogContent closeLabel={APP_TEXT.common.close}>
                <DialogHeader>
                    <DialogTitle>{text.title}</DialogTitle>
                    <DialogDescription>
                        {redirect.automatic ? text.automaticDescription : text.description}
                    </DialogDescription>
                </DialogHeader>
                <RedirectForm
                    initialValues={{ fromPath, toPath, statusCode }}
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
