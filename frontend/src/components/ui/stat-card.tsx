import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export interface StatCardProps {
  label: string;
  value: number | string;
  className?: string;
}

export function StatCard({ label, value, className }: StatCardProps) {
  return (
    <Card className={cn('px-6 py-5', className)}>
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className="shrink-0 bg-gradient-to-br from-primary to-accent bg-clip-text text-4xl font-extrabold leading-none tracking-tight text-transparent tabular-nums sm:text-5xl">
          {value}
        </span>
      </div>
    </Card>
  );
}
