import { cn } from '@brickhouse/ui/utils';
import { BLOG_TEXT } from '../utils/blog-text';

type BlogFilterProps = {
    options: { id: string; title: string }[];
    value: string | undefined;
    onChange: (blogId: string | undefined) => void;
};

const BUTTON_CLASSES =
    'rounded px-3 py-1.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

/** All blog pages, or one: a row of toggle buttons like the messages filter. */
export const BlogFilter = ({ options, value, onChange }: BlogFilterProps) => {
    const choices = [{ id: undefined, title: BLOG_TEXT.filter.all }, ...options];

    return (
        <fieldset className="flex flex-wrap items-center gap-2">
            <legend className="sr-only">{BLOG_TEXT.filter.label}</legend>
            <div className="inline-flex w-fit flex-wrap rounded-md border border-input bg-card p-0.5">
                {choices.map((choice) => (
                    <button
                        key={choice.id ?? 'all'}
                        type="button"
                        aria-pressed={value === choice.id}
                        onClick={() => onChange(choice.id)}
                        className={cn(
                            BUTTON_CLASSES,
                            value === choice.id
                                ? 'bg-primary text-primary-foreground'
                                : 'text-primary hover:bg-primary/5',
                        )}
                    >
                        {choice.title}
                    </button>
                ))}
            </div>
        </fieldset>
    );
};
