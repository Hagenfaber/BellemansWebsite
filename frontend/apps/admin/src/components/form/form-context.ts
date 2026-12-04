import { createFormHookContexts } from '@tanstack/react-form';

/** The contexts the bundled fields and the submit button read their form and field from. */
export const { fieldContext, formContext, useFieldContext, useFormContext } = createFormHookContexts();
