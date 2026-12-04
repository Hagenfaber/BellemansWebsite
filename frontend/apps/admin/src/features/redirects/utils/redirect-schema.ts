import { z } from 'zod';
import type { RedirectRequest } from '../types';
import { normalizeRedirectPath } from './redirect-path';
import { type RedirectFormValues, validateRedirect } from './validate-redirect';

/**
 * The add/edit form's validator: the rules of {@link validateRedirect}, each on its own field. Parsing
 * also normalises both paths, so the request carries exactly what the Admin API will store.
 */
export const redirectSchema = z
    .object({ fromPath: z.string(), toPath: z.string(), statusCode: z.number() })
    .superRefine((values, context) => {
        for (const [field, message] of Object.entries(validateRedirect(values))) {
            context.addIssue({ code: 'custom', path: [field], message });
        }
    })
    .transform(
        (values): RedirectRequest => ({
            fromPath: normalizeRedirectPath(values.fromPath),
            toPath: normalizeRedirectPath(values.toPath),
            statusCode: values.statusCode,
        }),
    ) satisfies z.ZodType<RedirectRequest, RedirectFormValues>;
