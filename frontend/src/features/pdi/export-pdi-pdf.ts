import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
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

  // Cabeçalho estilizado Criadores #21078 (Preto + Verde + Rosa)
  doc.setFillColor(9, 9, 11);
  doc.rect(0, 0, pageWidth, 68, 'F');
  doc.setFillColor(34, 197, 94);
  doc.rect(0, 64, pageWidth / 2, 4, 'F');
  doc.setFillColor(236, 72, 153);
  doc.rect(pageWidth / 2, 64, pageWidth / 2, 4, 'F');

  doc.setTextColor(250, 250, 250);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('CRIADORES #21078', 36, 30);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(212, 212, 216);
  doc.text(
    params.title ?? 'PDI — Plano de Desenvolvimento Individual',
    36,
    49,
  );

  doc.setFontSize(9);
  doc.setTextColor(161, 161, 170);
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
      textColor: [24, 24, 27],
      lineColor: [228, 228, 231],
      lineWidth: 0.5,
    },
    headStyles: {
      fillColor: [17, 19, 21],
      textColor: [34, 197, 94],
      fontStyle: 'bold',
      fontSize: 9,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 249],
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
