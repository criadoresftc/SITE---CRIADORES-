import * as React from 'react';
import { tv, type VariantProps } from 'tailwind-variants';

export const badgeVariants = tv({
  base: 'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
  variants: {
    variant: {
      default: 'border-primary/40 bg-primary/15 text-primary',
      pink: 'border-accent/40 bg-accent/15 text-brand-pink-soft',
      avancado:
        'border-primary/60 text-white font-bold tracking-wide bg-[linear-gradient(120deg,#22c55e_0%,#111315_32%,#ec4899_65%,#16a34a_100%)] bg-[length:260%_260%] animate-brand-rgb drop-shadow-sm',
      secondary: 'border-border bg-secondary text-secondary-foreground',
      warning: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
      info: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
      destructive: 'border-destructive/40 bg-destructive/15 text-destructive',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={badgeVariants({ variant, className })} {...props} />
  );
}
