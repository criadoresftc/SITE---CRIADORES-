import fs from 'node:fs';
import path from 'node:path';

const FRONTEND_SRC = path.resolve(process.cwd(), 'frontend', 'src');
const ALLOWED_FILES = new Set([
  path.resolve(FRONTEND_SRC, 'index.css'),
  path.resolve(FRONTEND_SRC, 'lib', 'design-tokens.ts'),
]);

const EXTENSIONS = new Set(['.ts', '.tsx', '.css']);

// Detecta cores hardcoded (#hex, rgb/rgba/hsl/oklch) e classes literais de paleta do Tailwind
// Ignora "#21078" (identificador oficial da equipe Criadores #21078)
const HARDCODED_COLOR_PATTERN =
  /(#(?!21078\b)[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(|\b(?:bg|text|border|ring|shadow|from|via|to|fill|stroke)-(?:white|black|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)(?:-[0-9]{2,3})?(?:\/[0-9]{1,3})?\b)/g;

function walkFiles(dirPath) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(fullPath));
    } else if (EXTENSIONS.has(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }

  return files;
}

const violations = [];

for (const filePath of walkFiles(FRONTEND_SRC)) {
  if (ALLOWED_FILES.has(filePath)) {
    continue;
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split(/\r?\n/);

  lines.forEach((line, index) => {
    const matches = line.match(HARDCODED_COLOR_PATTERN);
    if (matches) {
      violations.push({
        file: path.relative(process.cwd(), filePath),
        line: index + 1,
        matches: [...new Set(matches)],
      });
    }
  });
}

if (violations.length > 0) {
  console.error(
    '\n[Design System] Cores hardcoded detectadas! Utilize tokens de frontend/src/index.css (@theme) ou getThemeColorRgb:\n',
  );
  for (const v of violations) {
    console.error(`  - ${v.file}:${v.line} -> ${v.matches.join(', ')}`);
  }
  console.error('');
  process.exit(1);
}

console.log('[Design System] OK — Nenhuma cor hardcoded encontrada em frontend/src.');
