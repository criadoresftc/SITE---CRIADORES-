import { Moon, Sun } from 'lucide-react';
import { tv } from 'tailwind-variants';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/contexts/ThemeContext';
import { cn } from '@/lib/utils';

const themeIconVariants = tv({
  base: 'h-4 w-4 transition-all duration-200',
  variants: {
    active: {
      true: 'scale-100 rotate-0 opacity-100',
      false: 'scale-0 -rotate-90 opacity-0',
    },
  },
});

export interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const label = isDark ? 'Ativar modo claro' : 'Ativar modo escuro';

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={!isDark}
      title={label}
      className={cn(
        'relative bg-card/90 backdrop-blur-sm shadow-sm hover:border-primary/40',
        className,
      )}
    >
      <Sun
        aria-hidden="true"
        className={cn(
          themeIconVariants({ active: isDark }),
          'text-primary',
        )}
      />
      <Moon
        aria-hidden="true"
        className={cn(
          themeIconVariants({ active: !isDark }),
          'absolute text-accent',
        )}
      />
    </Button>
  );
}
