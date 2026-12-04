import { Input } from '@brickhouse/ui/ui/input';
import { Label } from '@brickhouse/ui/ui/label';
import { Search } from 'lucide-react';
import { useId } from 'react';
import { REDIRECTS_TEXT } from '../utils/redirects-text';

type RedirectSearchProps = {
    value: string;
    onChange: (value: string) => void;
};

/** Filters the table on the from and to path as the user types. */
export const RedirectSearch = ({ value, onChange }: RedirectSearchProps) => {
    const id = useId();
    const text = REDIRECTS_TEXT.search;

    return (
        <div className="grid max-w-sm gap-1.5">
            <Label htmlFor={id}>{text.label}</Label>
            <div className="relative">
                <Search aria-hidden="true" className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                <Input
                    id={id}
                    type="search"
                    value={value}
                    placeholder={text.placeholder}
                    onChange={(event) => onChange(event.target.value)}
                    autoComplete="off"
                    className="bg-card pl-8"
                />
            </div>
        </div>
    );
};
