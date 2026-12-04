import { Label } from '@brickhouse/ui/ui/label';
import { Switch } from '@brickhouse/ui/ui/switch';
import { useId } from 'react';

type SettingSwitchProps = {
    label: string;
    help?: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
    disabled?: boolean;
};

export const SettingSwitch = ({ label, help, checked, onChange, disabled }: SettingSwitchProps) => {
    const id = useId();

    return (
        <div className="flex items-start gap-3">
            <Switch
                id={id}
                checked={checked}
                onCheckedChange={onChange}
                disabled={disabled}
                aria-describedby={help ? `${id}-help` : undefined}
                className="mt-0.5"
            />
            <div className="grid gap-0.5">
                <Label htmlFor={id}>{label}</Label>
                {help && (
                    <p id={`${id}-help`} className="text-xs text-muted-foreground">
                        {help}
                    </p>
                )}
            </div>
        </div>
    );
};
