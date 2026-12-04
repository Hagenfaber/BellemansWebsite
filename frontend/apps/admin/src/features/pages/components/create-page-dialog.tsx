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
import { useCreatePage } from '../hooks/use-create-page';
import { PAGES_TEXT } from '../utils/pages-text';
import { CreatePageForm } from './create-page-form';

type CreatePageDialogProps = {
    defaultLanguage: string;
};

export const CreatePageDialog = ({ defaultLanguage }: CreatePageDialogProps) => {
    const [open, setOpen] = useState(false);
    const { submit, serverErrors, clearServerErrors } = useCreatePage();
    const text = PAGES_TEXT.create;

    const changeOpen = (next: boolean) => {
        clearServerErrors();
        setOpen(next);
    };

    return (
        <Dialog open={open} onOpenChange={changeOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus aria-hidden="true" />
                    {PAGES_TEXT.overview.create}
                </Button>
            </DialogTrigger>
            <DialogContent closeLabel={APP_TEXT.common.close}>
                <DialogHeader>
                    <DialogTitle>{text.title}</DialogTitle>
                    <DialogDescription>{text.description}</DialogDescription>
                </DialogHeader>
                <CreatePageForm
                    defaultLanguage={defaultLanguage}
                    onSubmit={submit}
                    serverErrors={serverErrors}
                    onEdit={clearServerErrors}
                    onCancel={() => changeOpen(false)}
                />
            </DialogContent>
        </Dialog>
    );
};
