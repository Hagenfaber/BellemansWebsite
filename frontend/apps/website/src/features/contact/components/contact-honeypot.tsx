type ContactHoneypotProps = {
    value: string;
    onChange: (value: string) => void;
};

/**
 * A field people never see, hear or reach by keyboard; bots fill it, and the API then drops the request.
 * Deliberately without a label, so it adds no text to the page.
 */
export const ContactHoneypot = ({ value, onChange }: ContactHoneypotProps) => (
    <div className="sr-only" aria-hidden="true">
        <input
            id="website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={value}
            onChange={(event) => onChange(event.target.value)}
        />
    </div>
);
