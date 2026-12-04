import { Root } from '@radix-ui/react-label';
import type { ComponentProps } from 'react';
import { cn } from '#/utils';

const LABEL_CLASSES = 'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70';

type LabelProps = ComponentProps<typeof Root>;

export const Label = ({ className, ...props }: LabelProps) => (
    <Root className={cn(LABEL_CLASSES, className)} {...props} />
);
