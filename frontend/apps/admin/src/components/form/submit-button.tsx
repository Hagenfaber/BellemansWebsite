import { Button } from '@brickhouse/ui/ui/button';
import { useFormContext } from './form-context';

type SubmitButtonProps = {
    label: string;
    pendingLabel: string;
};

/**
 * Disabled only while a submit is under way. An invalid form keeps it enabled on purpose: a submit
 * marks every field as touched, so the errors of fields not yet visited show up, where a disabled
 * button would leave the user without a reason.
 */
export const SubmitButton = ({ label, pendingLabel }: SubmitButtonProps) => {
    const form = useFormContext();

    return (
        <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? pendingLabel : label}
                </Button>
            )}
        </form.Subscribe>
    );
};
