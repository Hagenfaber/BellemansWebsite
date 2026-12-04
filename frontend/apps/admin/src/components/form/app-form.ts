import { createFormHook } from '@tanstack/react-form';
import { fieldContext, formContext } from './form-context';
import { SubmitButton } from './submit-button';
import { TextField } from './text-field';

/**
 * The app's form hook: `form.AppField` offers the bundled `TextField`, and `form.AppForm` the
 * `SubmitButton`, so every form validates and shows errors the same way.
 */
export const { useAppForm } = createFormHook({
    fieldContext,
    formContext,
    fieldComponents: { TextField },
    formComponents: { SubmitButton },
});
