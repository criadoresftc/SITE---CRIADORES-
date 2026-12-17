import * as React from 'react';
import { tv, type VariantProps } from 'tailwind-variants';

export const alertVariants = tv({
  base: 'relative w-full rounded-lg border px-4 py-3 text-sm flex items-start gap-3',
  variants: {
    variant: {
      default: 'border-border bg-secondary text-foreground',
      success: 'border-primary/40 bg-primary/10 text-primary',
      pink: 'border-accent/40 bg-accent/10 text-brand-pink-soft',
      destructive: 'border-destructive/40 bg-destructive/10 text-destructive',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

export interface AlertProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof alertVariants> {}

export function Alert({ className, variant, ...props }: AlertProps) {
  return (
    <div
      role="alert"
      className={alertVariants({ variant, className })}
      {...props}
    />
  );
}
