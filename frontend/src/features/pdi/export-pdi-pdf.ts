import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getThemeColorRgb } from '@/lib/design-tokens';
import {
  PDI_LEVEL_LABELS,
  PDI_LEVEL_ORDER,
  PDI_PILLAR_LABELS,
  PDI_STATUS_LABELS,
} from '@/types/domain';
import type { MemberPdiRow } from './pdi-helpers';

export function exportPdiToPdf(params: {
  rows: MemberPdiRow[];
  title?: string;
  fileName?: string;
}): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  const backgroundRgb = getThemeColorRgb('--color-background');
  const cardRgb = getThemeColorRgb('--color-card');
  const foregroundRgb = getThemeColorRgb('--color-foreground');
  const primaryRgb = getThemeColorRgb('--color-primary');
  const accentRgb = getThemeColorRgb('--color-accent');
  const mutedForegroundRgb = getThemeColorRgb('--color-muted-foreground');
  const printForegroundRgb = getThemeColorRgb('--color-print-foreground');
  const printSubtitleRgb = getThemeColorRgb('--color-print-subtitle');
  const printBorderRgb = getThemeColorRgb('--color-print-border');
  const printRowAltRgb = getThemeColorRgb('--color-print-row-alt');

  // Cabeçalho estilizado Criadores #21078 (tokens do Design System)
  doc.setFillColor(...backgroundRgb);
  doc.rect(0, 0, pageWidth, 68, 'F');
  doc.setFillColor(...primaryRgb);
  doc.rect(0, 64, pageWidth / 2, 4, 'F');
  doc.setFillColor(...accentRgb);
  doc.rect(pageWidth / 2, 64, pageWidth / 2, 4, 'F');

  doc.setTextColor(...foregroundRgb);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('CRIADORES #21078', 36, 30);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...printSubtitleRgb);
  doc.text(
    params.title ?? 'PDI — Plano de Desenvolvimento Individual',
    36,
    49,
  );

  doc.setFontSize(9);
  doc.setTextColor(...mutedForegroundRgb);
  doc.text(
    `Gerado em ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
    pageWidth - 36,
    42,
    { align: 'right' },
  );

  const tableRows: string[][] = [];

  for (const row of params.rows) {
    if (row.goals.length === 0) {
      tableRows.push([
        `${row.name}${row.department ? `\n(${row.department})` : ''}`,
        PDI_LEVEL_LABELS[row.currentLevel],
        'Sem metas cadastradas',
        '—',
        '—',
        '—',
        '—',
      ]);
      continue;
    }

    for (const level of PDI_LEVEL_ORDER) {
      for (const goal of row.byLevel[level]) {
        const tasksText =
          goal.tasks.length > 0
            ? goal.tasks
                .map(
                  (task, idx) =>
                    `${task.isCompleted ? '[x]' : '[ ]'} ${idx + 1}. ${task.title}`,
                )
                .join('\n')
            : 'Sem tarefas cadastradas';

        tableRows.push([
          `${row.name}${row.department ? `\n(${row.department})` : ''}`,
          PDI_LEVEL_LABELS[goal.level],
          goal.description.trim().length > 0
            ? `${goal.title}\n${goal.description}`
            : goal.title,
          PDI_PILLAR_LABELS[goal.pillar],
          tasksText,
          PDI_STATUS_LABELS[goal.status],
          goal.dueDate
            ? new Date(goal.dueDate).toLocaleDateString('pt-BR')
            : '—',
        ]);
      }
    }
  }

  autoTable(doc, {
    startY: 86,
    head: [['Membro', 'Nível', 'Meta', 'Pilar', 'Tarefas', 'Status', 'Prazo']],
    body: tableRows,
    theme: 'grid',
    styles: {
      fontSize: 8.5,
      cellPadding: 6,
      valign: 'top',
      textColor: printForegroundRgb,
      lineColor: printBorderRgb,
      lineWidth: 0.5,
    },
    headStyles: {
      fillColor: cardRgb,
      textColor: primaryRgb,
      fontStyle: 'bold',
      fontSize: 9,
    },
    alternateRowStyles: {
      fillColor: printRowAltRgb,
    },
    columnStyles: {
      0: { cellWidth: 110 },
      1: { cellWidth: 68 },
      2: { cellWidth: 170 },
      3: { cellWidth: 72 },
      4: { cellWidth: 210 },
      5: { cellWidth: 72 },
      6: { cellWidth: 65 },
    },
  });

  const safeFileName =
    params.fileName ??
    `pdi-criadores-21078-${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(safeFileName);
}
