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
import { useAddLanguage } from '../hooks/use-add-language';
import { LANGUAGES_TEXT } from '../utils/languages-text';
import { AddLanguageForm } from './add-language-form';

export const AddLanguageDialog = () => {
    const [open, setOpen] = useState(false);
    const { submit, serverErrors, clearServerErrors } = useAddLanguage(() => setOpen(false));
    const text = LANGUAGES_TEXT.add;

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
                <AddLanguageForm
                    onSubmit={submit}
                    serverErrors={serverErrors}
                    onEdit={clearServerErrors}
                    onCancel={() => changeOpen(false)}
                />
            </DialogContent>
        </Dialog>
    );
};
