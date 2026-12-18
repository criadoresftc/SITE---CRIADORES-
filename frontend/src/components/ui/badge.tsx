import * as React from 'react';
import { tv, type VariantProps } from 'tailwind-variants';

export const badgeVariants = tv({
  base: 'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
  variants: {
    variant: {
      default: 'border-primary/40 bg-primary/15 text-primary',
      pink: 'border-accent/40 bg-accent/15 text-brand-pink-soft',
      mediano:
        'border-accent/80 bg-[#120b11] text-brand-pink-soft font-semibold shadow-[0_0_12px_rgba(236,72,153,0.38),inset_0_0_8px_rgba(236,72,153,0.16)]',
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
