import type { Issue } from '../types';
import { EDITOR_TEXT } from './editor-text';

const severityOf = (severity: unknown): Issue['severity'] =>
    String(severity).toLowerCase() === 'error' ? 'error' : 'warning';

/** The server's findings in the UI language where the code is known, and with a normalised severity. */
export const localizeIssues = (issues: readonly Issue[]): Issue[] =>
    issues.map((issue) => ({
        ...issue,
        severity: severityOf(issue.severity),
        message: EDITOR_TEXT.serverIssues[issue.code] ?? issue.message,
    }));
