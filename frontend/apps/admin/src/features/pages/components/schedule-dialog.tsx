import { Button } from '@brickhouse/ui/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@brickhouse/ui/ui/dialog';
import { Input } from '@brickhouse/ui/ui/input';
import { Label } from '@brickhouse/ui/ui/label';
import { CalendarClock } from 'lucide-react';
import { useId, useState } from 'react';
import { toast } from 'sonner';
import { isValidationError } from '@/lib/api/problem-details';
import { formatDateTime } from '@/lib/format';
import { APP_TEXT } from '@/lib/ui-text';
import { useSchedulePageMutation } from '../api/use-schedule-page-mutation';
import type { BuilderSession } from '../types';
import { PAGES_TEXT } from '../utils/pages-text';
import { fromLocalInputValue, isInFuture, suggestedScheduleValue, toLocalInputValue } from '../utils/schedule';

type ScheduleDialogProps = { session: BuilderSession };

/** Publishes the draft automatically at a chosen moment, or cancels a planned publication. */
export const ScheduleDialog = ({ session }: ScheduleDialogProps) => {
    const scheduled = session.server.scheduledPublishAt ?? undefined;
    const [open, setOpen] = useState(false);
    const [value, setValue] = useState('');
    const [now, setNow] = useState(0);
    const [refused, setRefused] = useState(false);
    const mutation = useSchedulePageMutation(session.server.id);
    const inputId = useId();
    const text = PAGES_TEXT.schedule;
    const publishAt = fromLocalInputValue(value);
    const valid = isInFuture(publishAt, now) && !refused;

    const openDialog = () => {
        const current = Date.now();
        setNow(current);
        setValue(scheduled ? toLocalInputValue(scheduled) : suggestedScheduleValue(current));
        setRefused(false);
        setOpen(true);
    };

    /** The only refusal the API has for a schedule is a moment in the past: shown on the field. */
    const submit = async (next: string | null) => {
        await session.flush();
        try {
            session.load(await mutation.mutateAsync(next));
            toast.success(next ? text.done(formatDateTime(next)) : text.cancelled);
            setOpen(false);
        } catch (error) {
            setRefused(isValidationError(error));
        }
    };

    return (
        <>
            <Button variant="outline" onClick={openDialog}>
                <CalendarClock aria-hidden="true" />
                {scheduled ? text.current(formatDateTime(scheduled)) : text.open}
            </Button>
            <Dialog open={open} onOpenChange={(next) => !mutation.isPending && setOpen(next)}>
                <DialogContent closeLabel={APP_TEXT.common.close}>
                    <DialogHeader>
                        <DialogTitle>{text.title}</DialogTitle>
                        <DialogDescription>{text.description}</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-1.5">
                        <Label htmlFor={inputId}>{text.label}</Label>
                        <Input
                            id={inputId}
                            type="datetime-local"
                            value={value}
                            onChange={(event) => {
                                setRefused(false);
                                setValue(event.target.value);
                            }}
                            aria-invalid={!valid}
                            aria-describedby={`${inputId}-error`}
                            className="w-64 bg-card"
                        />
                        {!valid && (
                            <p id={`${inputId}-error`} className="text-xs text-destructive">
                                {text.inPast}
                            </p>
                        )}
                    </div>
                    <DialogFooter>
                        {scheduled && (
                            <Button
                                variant="ghost"
                                className="mr-auto"
                                disabled={mutation.isPending}
                                onClick={() => void submit(null).catch(() => undefined)}
                            >
                                {text.cancel}
                            </Button>
                        )}
                        <Button variant="outline" onClick={() => setOpen(false)} disabled={mutation.isPending}>
                            {APP_TEXT.common.cancel}
                        </Button>
                        <Button
                            disabled={!valid || mutation.isPending}
                            onClick={() => publishAt && void submit(publishAt).catch(() => undefined)}
                        >
                            {mutation.isPending ? text.pending : text.confirm}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};
