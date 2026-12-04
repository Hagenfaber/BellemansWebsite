import type { FormEvent } from 'react';
import { useContactForm } from '../hooks/use-contact-form';
import type { ContactFormTexts } from '../types';
import { type ContactField, fieldErrorText } from '../utils/contact-response';
import { ContactFormFeedback } from './contact-form-feedback';
import { ContactHoneypot } from './contact-honeypot';
import { ContactInput } from './contact-input';
import { ContactSubmitButton } from './contact-submit-button';
import { ContactTextarea } from './contact-textarea';
import { RequiredMarker } from './required-marker';

const MESSAGE_ROWS = 6;

type FieldApi = {
    name: string;
    state: { value: string };
    handleBlur: () => void;
    handleChange: (value: string) => void;
};

/** The props every form control shares: id, value and change handling. */
const controlProps = (field: FieldApi) => ({
    id: field.name,
    value: field.state.value,
    onBlur: field.handleBlur,
    onChange: (event: { target: { value: string } }) => field.handleChange(event.target.value),
});

type ContactFormProps = {
    texts: ContactFormTexts;
};

export const ContactForm = ({ texts }: ContactFormProps) => {
    const { form, status } = useContactForm();
    const errorOf = (field: ContactField) =>
        status.kind === 'invalid' ? fieldErrorText(status.fields[field], texts) : undefined;

    const onSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        event.stopPropagation();
        form.handleSubmit();
    };

    return (
        <section className="py-16 px-4">
            <div className="container mx-auto max-w-4xl">
                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                    <form onSubmit={onSubmit} className="p-8 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <form.Field name="name">
                                    {(field) => (
                                        <ContactInput
                                            type="text"
                                            label={texts.nameLabel}
                                            placeholder={texts.namePlaceholder}
                                            error={errorOf('name')}
                                            required
                                            {...controlProps(field)}
                                        />
                                    )}
                                </form.Field>
                            </div>

                            <div>
                                <form.Field name="email">
                                    {(field) => (
                                        <ContactInput
                                            type="email"
                                            label={texts.emailLabel}
                                            placeholder={texts.emailPlaceholder}
                                            error={errorOf('email')}
                                            required
                                            {...controlProps(field)}
                                        />
                                    )}
                                </form.Field>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-6">
                            <div>
                                <form.Field name="phone">
                                    {(field) => (
                                        <ContactInput
                                            type="tel"
                                            label={texts.phoneLabel}
                                            placeholder={texts.phonePlaceholder}
                                            error={errorOf('phone')}
                                            {...controlProps(field)}
                                        />
                                    )}
                                </form.Field>
                            </div>
                        </div>

                        <div>
                            <form.Field name="message">
                                {(field) => (
                                    <ContactTextarea
                                        label={texts.messageLabel}
                                        placeholder={texts.messagePlaceholder}
                                        error={errorOf('message')}
                                        rows={MESSAGE_ROWS}
                                        required
                                        {...controlProps(field)}
                                    />
                                )}
                            </form.Field>
                        </div>

                        <form.Field name="website">
                            {(field) => <ContactHoneypot value={field.state.value} onChange={field.handleChange} />}
                        </form.Field>

                        <div className="flex items-center justify-between">
                            <p className="text-sm text-site-muted">
                                <RequiredMarker /> {texts.requiredFieldsNote}
                            </p>
                            <ContactSubmitButton
                                submitting={status.kind === 'submitting'}
                                label={texts.submitLabel}
                                submittingLabel={texts.submittingLabel}
                            />
                        </div>

                        <ContactFormFeedback status={status} texts={texts} />
                    </form>
                </div>
            </div>
        </section>
    );
};
