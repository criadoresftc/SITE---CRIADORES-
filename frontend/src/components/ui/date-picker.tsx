import * as React from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Calendar as CalendarIcon, X } from 'lucide-react';
import { tv } from 'tailwind-variants';
import { Button } from './button';
import { Calendar } from './calendar';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

const triggerVariants = tv({
  base: 'w-full justify-between text-left font-normal',
  variants: {
    hasValue: {
      true: 'text-foreground',
      false: 'text-muted-foreground',
    },
  },
});

export interface DatePickerProps {
  id?: string;
  value?: Date;
  onChange: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function DatePicker({
  id,
  value,
  onChange,
  placeholder = 'Selecione uma data',
  disabled = false,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          className={triggerVariants({ hasValue: Boolean(value) })}
        >
          <span className="inline-flex items-center gap-2 truncate">
            <CalendarIcon
              className="h-4 w-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            {value
              ? format(value, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })
              : placeholder}
          </span>
          {value && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Limpar data"
              className="rounded p-0.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
              onClick={(event) => {
                event.stopPropagation();
                onChange(undefined);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  event.stopPropagation();
                  onChange(undefined);
                }
              }}
            >
              <X className="h-3.5 w-3.5" />
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-3" align="start">
        <Calendar
          mode="single"
          selected={value}
          onSelect={(date) => {
            onChange(date);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
