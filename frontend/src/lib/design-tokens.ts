export type RgbTuple = [number, number, number];

export type ColorTokenName =
  | '--color-background'
  | '--color-foreground'
  | '--color-card'
  | '--color-primary'
  | '--color-primary-strong'
  | '--color-accent'
  | '--color-muted-foreground'
  | '--color-print-foreground'
  | '--color-print-subtitle'
  | '--color-print-border'
  | '--color-print-row-alt';

function parseCssColorToRgb(rawValue: string): RgbTuple | null {
  const value = rawValue.trim();

  if (value.startsWith('#')) {
    const hex = value.slice(1);
    const normalized =
      hex.length === 3
        ? hex
            .split('')
            .map((char) => char + char)
            .join('')
        : hex;

    if (normalized.length === 6) {
      const r = Number.parseInt(normalized.slice(0, 2), 16);
      const g = Number.parseInt(normalized.slice(2, 4), 16);
      const b = Number.parseInt(normalized.slice(4, 6), 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return [r, g, b];
      }
    }
  }

  const rgbMatch = value.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbMatch) {
    return [
      Number.parseInt(rgbMatch[1], 10),
      Number.parseInt(rgbMatch[2], 10),
      Number.parseInt(rgbMatch[3], 10),
    ];
  }

  return null;
}

/**
 * Lê um token de cor do Design System (definido em src/index.css via @theme)
 * e retorna a tupla RGB para uso em bibliotecas imperativas (ex.: jsPDF, Canvas).
 */
export function getThemeColorRgb(token: ColorTokenName): RgbTuple {
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const rawValue = window
      .getComputedStyle(document.documentElement)
      .getPropertyValue(token);
    const parsed = parseCssColorToRgb(rawValue);
    if (parsed) {
      return parsed;
    }
  }

  return [0, 0, 0];
}
