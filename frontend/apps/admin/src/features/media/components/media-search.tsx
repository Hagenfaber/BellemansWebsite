import { Input } from '@brickhouse/ui/ui/input';
import { Label } from '@brickhouse/ui/ui/label';
import { Search } from 'lucide-react';
import { useId } from 'react';
import { MEDIA_TEXT } from '../utils/media-text';

type MediaSearchProps = {
    value: string;
    onChange: (value: string) => void;
};

/** Searches the library on file name; the caller debounces before it asks the API. */
export const MediaSearch = ({ value, onChange }: MediaSearchProps) => {
    const id = useId();
    const text = MEDIA_TEXT.filters;

    return (
        <div className="grid w-full max-w-sm gap-1.5">
            <Label htmlFor={id}>{text.searchLabel}</Label>
            <div className="relative">
                <Search aria-hidden="true" className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                <Input
                    id={id}
                    type="search"
                    value={value}
                    placeholder={text.searchPlaceholder}
                    onChange={(event) => onChange(event.target.value)}
                    autoComplete="off"
                    className="bg-card pl-8"
                />
            </div>
        </div>
    );
};
