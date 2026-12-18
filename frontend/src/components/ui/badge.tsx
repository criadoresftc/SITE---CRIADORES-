import * as React from 'react';
import { tv, type VariantProps } from 'tailwind-variants';

export const badgeVariants = tv({
  base: 'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
  variants: {
    variant: {
      default: 'border-primary/40 bg-primary/15 text-primary',
      pink: 'border-accent/40 bg-accent/15 text-brand-pink-soft',
      mediano:
        'border-accent/80 bg-accent-surface text-brand-pink-soft font-semibold shadow-accent-glow',
      avancado:
        'border-primary/60 text-brand-rgb-foreground font-bold tracking-wide bg-brand-rgb animate-brand-rgb drop-shadow-sm',
      secondary: 'border-border bg-secondary text-secondary-foreground',
      warning: 'border-warning/40 bg-warning/15 text-warning-foreground',
      info: 'border-info/40 bg-info/15 text-info-foreground',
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

export function Badge({ className, variant, children, ...props }: BadgeProps) {
  return (
    <span className={badgeVariants({ variant, className })} {...props}>
      {variant === 'mediano' && (
        <span className="relative flex h-2 w-2" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
        </span>
      )}
      {children}
    </span>
  );
}
