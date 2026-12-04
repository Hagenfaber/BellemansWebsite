const FOCUSABLE = 'input, textarea, [contenteditable="true"], button, [role="combobox"]';

/**
 * Brings a section's card (and a field in it, when named) into view and focuses the field's first
 * control, after the card has rendered open. A field that is not found leaves the focus on the card.
 */
export const focusField = (sectionId: string, field?: string): void => {
    requestAnimationFrame(() => {
        const card = document.getElementById(`section-${sectionId}`);
        if (!card) {
            return;
        }

        const target = field ? card.querySelector<HTMLElement>(`[data-field="${CSS.escape(field)}"]`) : null;
        (target ?? card).scrollIntoView({ behavior: 'smooth', block: 'center' });
        target?.querySelector<HTMLElement>(FOCUSABLE)?.focus({ preventScroll: true });
    });
};
