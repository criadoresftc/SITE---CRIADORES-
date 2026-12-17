import { ptBR } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DayPicker, type DayPickerProps } from 'react-day-picker';
import { tv } from 'tailwind-variants';
import { buttonVariants } from './button';

const calendarSlots = tv({
  slots: {
    root: 'p-1',
    months: 'flex flex-col gap-4 sm:flex-row',
    month: 'flex flex-col gap-3',
    month_caption: 'relative flex items-center justify-center pt-1',
    caption_label: 'text-sm font-semibold capitalize text-foreground',
    nav: 'flex items-center justify-between',
    month_grid: 'w-full border-collapse space-y-1',
    weekdays: 'flex',
    weekday:
      'w-9 rounded-md text-[0.75rem] font-medium capitalize text-muted-foreground',
    week: 'mt-1.5 flex w-full',
    day: 'relative h-9 w-9 p-0 text-center text-sm focus-within:relative focus-within:z-20',
    day_button:
      'inline-flex h-9 w-9 items-center justify-center rounded-md text-sm font-normal text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
    selected:
      '[&>button]:bg-primary [&>button]:text-primary-foreground [&>button]:font-semibold [&>button]:hover:bg-primary/90',
    today:
      '[&>button]:border [&>button]:border-accent/70 [&>button]:text-brand-pink-soft',
    outside: '[&>button]:text-muted-foreground/40',
    disabled: '[&>button]:pointer-events-none [&>button]:opacity-30',
    hidden: 'invisible',
  },
});

const styles = calendarSlots();

export function Calendar({
  className,
  showOutsideDays = true,
  ...props
}: DayPickerProps) {
  return (
    <DayPicker
      locale={ptBR}
      showOutsideDays={showOutsideDays}
      className={styles.root({ className })}
      classNames={{
        months: styles.months(),
        month: styles.month(),
        month_caption: styles.month_caption(),
        caption_label: styles.caption_label(),
        nav: styles.nav(),
        button_previous: buttonVariants({
          variant: 'outline',
          size: 'icon',
          className: 'absolute left-1 top-0 h-7 w-7',
        }),
        button_next: buttonVariants({
          variant: 'outline',
          size: 'icon',
          className: 'absolute right-1 top-0 h-7 w-7',
        }),
        month_grid: styles.month_grid(),
        weekdays: styles.weekdays(),
        weekday: styles.weekday(),
        week: styles.week(),
        day: styles.day(),
        day_button: styles.day_button(),
        selected: styles.selected(),
        today: styles.today(),
        outside: styles.outside(),
        disabled: styles.disabled(),
        hidden: styles.hidden(),
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === 'left' ? (
            <ChevronLeft className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          ),
      }}
      {...props}
    />
  );
}
