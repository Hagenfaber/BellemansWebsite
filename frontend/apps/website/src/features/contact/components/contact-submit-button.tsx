import { Send } from 'lucide-react';

type ContactSubmitButtonProps = {
    submitting: boolean;
    label: string;
    submittingLabel: string;
};

export const ContactSubmitButton = ({ submitting, label, submittingLabel }: ContactSubmitButtonProps) => (
    <button
        type="submit"
        disabled={submitting}
        className="bg-site-accent text-site-primary font-bold py-3 px-8 rounded-lg hover:bg-site-primary hover:text-site-accent transition duration-300 flex items-center justify-center"
    >
        {submitting ? (
            submittingLabel || label
        ) : (
            <>
                {label} <Send className="ml-2 h-4 w-4" />{' '}
            </>
        )}
    </button>
);
