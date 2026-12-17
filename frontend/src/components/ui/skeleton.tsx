import { tv } from 'tailwind-variants';

const skeletonVariants = tv({
  base: 'animate-pulse rounded-md bg-secondary/80',
});

export function Skeleton({ className }: { className?: string }) {
  return <div className={skeletonVariants({ className })} />;
}
