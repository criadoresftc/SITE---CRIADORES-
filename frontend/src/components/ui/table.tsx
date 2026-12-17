import * as React from 'react';
import { tv } from 'tailwind-variants';

const tableSlots = tv({
  slots: {
    wrapper: 'relative w-full overflow-x-auto rounded-lg border border-border',
    table: 'w-full caption-bottom text-sm',
    header: '[&_tr]:border-b bg-secondary/40',
    body: '[&_tr:last-child]:border-0',
    row: 'border-b border-border transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary',
    head: 'h-11 px-4 text-left align-middle text-xs font-semibold uppercase tracking-wider text-muted-foreground',
    cell: 'p-4 align-middle',
  },
});

const styles = tableSlots();

export function Table({
  className,
  ...props
}: React.TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className={styles.wrapper()}>
      <table className={styles.table({ className })} {...props} />
    </div>
  );
}

export function TableHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={styles.header({ className })} {...props} />;
}

export function TableBody({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={styles.body({ className })} {...props} />;
}

export function TableRow({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableRowElement>) {
  return <tr className={styles.row({ className })} {...props} />;
}

export function TableHead({
  className,
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return <th className={styles.head({ className })} {...props} />;
}

export function TableCell({
  className,
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={styles.cell({ className })} {...props} />;
}
