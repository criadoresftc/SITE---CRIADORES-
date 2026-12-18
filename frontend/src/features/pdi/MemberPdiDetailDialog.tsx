import * as React from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  FileDown,
  Plus,
  PlusCircle,
  Trash2,
  User,
} from 'lucide-react';
import { tv } from 'tailwind-variants';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  PDI_LEVEL_LABELS,
  PDI_LEVEL_ORDER,
  PDI_PILLAR_LABELS,
  PDI_STATUS_LABELS,
  type PdiLevel,
  type PdiStatus,
} from '@/types/domain';
import { exportPdiToPdf } from './export-pdi-pdf';
import {
  getLevelBadgeVariant,
  getStatusBadgeVariant,
  type MemberPdiRow,
} from './pdi-helpers';

const taskCheckVariants = tv({
  base: 'flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer',
  variants: {
    checked: {
      true: 'border-primary bg-primary text-primary-foreground',
      false: 'border-border bg-background hover:border-primary/60',
    },
  },
});

interface MemberPdiDetailDialogProps {
  memberRow: MemberPdiRow | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isManagerOrAdmin: boolean;
  busyGoalId: string | null;
  onStatusChange: (goalId: string, status: PdiStatus) => Promise<void>;
  onAddTask: (goalId: string, title: string) => Promise<void>;
  onToggleTask: (
    goalId: string,
    taskId: string,
    isCompleted: boolean,
  ) => Promise<void>;
  onRemoveTask: (goalId: string, taskId: string) => Promise<void>;
  onDelete: (goalId: string) => Promise<void>;
  onAddGoalForMember: (memberId: string, level: PdiLevel) => void;
}

export function MemberPdiDetailDialog({
  memberRow,
  open,
  onOpenChange,
  isManagerOrAdmin,
  busyGoalId,
  onStatusChange,
  onAddTask,
  onToggleTask,
  onRemoveTask,
  onDelete,
  onAddGoalForMember,
}: MemberPdiDetailDialogProps) {
  const [activeLevel, setActiveLevel] = React.useState<PdiLevel>('INICIANTE');
  const [newTaskDrafts, setNewTaskDrafts] = React.useState<
    Record<string, string>
  >({});

  React.useEffect(() => {
    if (memberRow && open) {
      setActiveLevel(memberRow.currentLevel);
      setNewTaskDrafts({});
    }
  }, [memberRow, open]);

  if (!memberRow) {
    return null;
  }

  async function handleQuickAddTask(goalId: string): Promise<void> {
    const title = (newTaskDrafts[goalId] ?? '').trim();
    if (title.length < 2) return;
    await onAddTask(goalId, title);
    setNewTaskDrafts((prev) => ({ ...prev, [goalId]: '' }));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <DialogTitle className="flex items-center gap-2 text-xl">
                <User className="h-5 w-5 text-primary" aria-hidden="true" />
                {memberRow.name}
              </DialogTitle>
              <Badge variant={getLevelBadgeVariant(memberRow.currentLevel)}>
                Nível {PDI_LEVEL_LABELS[memberRow.currentLevel]}
              </Badge>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                exportPdiToPdf({
                  rows: [memberRow],
                  title: `PDI Individual — ${memberRow.name}`,
                  fileName: `pdi-${memberRow.name.toLowerCase().replace(/\s+/g, '-')}.pdf`,
                })
              }
            >
              <FileDown className="h-4 w-4 text-primary" aria-hidden="true" />
              Exportar PDF
            </Button>
          </div>
          <DialogDescription>
            {memberRow.department ? `${memberRow.department} • ` : ''}
            {memberRow.completedGoals} de {memberRow.totalGoals} metas
            concluídas ({memberRow.progressPercent}%)
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all"
              style={{ width: `${memberRow.progressPercent}%` }}
            />
          </div>

          <Tabs
            value={activeLevel}
            onValueChange={(value) => setActiveLevel(value as PdiLevel)}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <TabsList className="sm:max-w-md">
                {PDI_LEVEL_ORDER.map((level) => (
                  <TabsTrigger key={level} value={level}>
                    <span>{PDI_LEVEL_LABELS[level]}</span>
                    <span className="rounded-full bg-secondary px-1.5 py-0.5 text-[11px] text-foreground">
                      {memberRow.byLevel[level].length}
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>

              {isManagerOrAdmin && (
                <Button
                  type="button"
                  size="sm"
                  variant="pink"
                  onClick={() =>
                    onAddGoalForMember(memberRow.memberId, activeLevel)
                  }
                >
                  <PlusCircle className="h-4 w-4" aria-hidden="true" />
                  Nova meta ({PDI_LEVEL_LABELS[activeLevel]})
                </Button>
              )}
            </div>

            {PDI_LEVEL_ORDER.map((level) => {
              const levelGoals = memberRow.byLevel[level];

              return (
                <TabsContent key={level} value={level} className="space-y-4">
                  {levelGoals.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                      Nenhuma meta cadastrada no nível{' '}
                      <span className="font-medium text-foreground">
                        {PDI_LEVEL_LABELS[level]}
                      </span>{' '}
                      para este membro.
                    </div>
                  ) : (
                    levelGoals.map((goal) => {
                      const isBusy = busyGoalId === goal.id;
                      const doneTasks = goal.tasks.filter(
                        (t) => t.isCompleted,
                      ).length;

                      return (
                        <div
                          key={goal.id}
                          className="space-y-4 rounded-lg border border-border bg-background/60 p-4"
                        >
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-semibold text-foreground">
                                  {goal.title}
                                </p>
                                <Badge variant="secondary">
                                  {PDI_PILLAR_LABELS[goal.pillar]}
                                </Badge>
                                <Badge
                                  variant={getStatusBadgeVariant(goal.status)}
                                >
                                  {goal.status === 'CONCLUIDO' ? (
                                    <CheckCircle2
                                      className="mr-1 h-3 w-3"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <Clock
                                      className="mr-1 h-3 w-3"
                                      aria-hidden="true"
                                    />
                                  )}
                                  {PDI_STATUS_LABELS[goal.status]}
                                </Badge>
                              </div>
                              {goal.description.trim().length > 0 && (
                                <p className="text-sm text-muted-foreground whitespace-pre-line">
                                  {goal.description}
                                </p>
                              )}
                              {goal.dueDate && (
                                <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                                  <Calendar
                                    className="h-3.5 w-3.5 text-brand-pink-soft"
                                    aria-hidden="true"
                                  />
                                  Prazo:{' '}
                                  {new Date(goal.dueDate).toLocaleDateString(
                                    'pt-BR',
                                  )}
                                </p>
                              )}
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                              {goal.tasks.length === 0 && (
                                <Select
                                  value={goal.status}
                                  disabled={isBusy}
                                  onValueChange={(value) =>
                                    void onStatusChange(
                                      goal.id,
                                      value as PdiStatus,
                                    )
                                  }
                                >
                                  <SelectTrigger
                                    aria-label={`Alterar status da meta ${goal.title}`}
                                    className="h-9 w-36"
                                  >
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="PENDENTE">
                                      Pendente
                                    </SelectItem>
                                    <SelectItem value="EM_ANDAMENTO">
                                      Em andamento
                                    </SelectItem>
                                    <SelectItem value="CONCLUIDO">
                                      Concluído
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                              )}

                              {isManagerOrAdmin && (
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="icon"
                                  disabled={isBusy}
                                  onClick={() => void onDelete(goal.id)}
                                  aria-label={`Excluir meta ${goal.title}`}
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </Button>
                              )}
                            </div>
                          </div>

                          <div className="space-y-2 border-t border-border/80 pt-3">
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                              Tarefas da meta ({doneTasks}/{goal.tasks.length})
                            </p>

                            {goal.tasks.length === 0 ? (
                              <p className="text-xs text-muted-foreground">
                                Nenhuma tarefa cadastrada ainda nesta meta.
                              </p>
                            ) : (
                              <ul className="space-y-1.5">
                                {goal.tasks.map((task, idx) => (
                                  <li
                                    key={task.id}
                                    className="flex items-center justify-between gap-2 rounded-md border border-border/60 bg-card/60 px-3 py-2"
                                  >
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() =>
                                        void onToggleTask(
                                          goal.id,
                                          task.id,
                                          !task.isCompleted,
                                        )
                                      }
                                      className="flex flex-1 items-center gap-3 text-left cursor-pointer disabled:opacity-50"
                                    >
                                      <span
                                        className={taskCheckVariants({
                                          checked: task.isCompleted,
                                        })}
                                      >
                                        {task.isCompleted && (
                                          <Check className="h-3.5 w-3.5" />
                                        )}
                                      </span>
                                      <span
                                        className={
                                          task.isCompleted
                                            ? 'text-sm text-muted-foreground line-through'
                                            : 'text-sm text-foreground'
                                        }
                                      >
                                        {idx + 1}. {task.title}
                                      </span>
                                    </button>

                                    {isManagerOrAdmin && (
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        disabled={isBusy}
                                        className="h-7 w-7"
                                        onClick={() =>
                                          void onRemoveTask(goal.id, task.id)
                                        }
                                        aria-label={`Remover tarefa ${task.title}`}
                                      >
                                        <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                                      </Button>
                                    )}
                                  </li>
                                ))}
                              </ul>
                            )}

                            {isManagerOrAdmin && (
                              <div className="flex items-center gap-2 pt-1">
                                <Input
                                  value={newTaskDrafts[goal.id] ?? ''}
                                  onChange={(event) =>
                                    setNewTaskDrafts((prev) => ({
                                      ...prev,
                                      [goal.id]: event.target.value,
                                    }))
                                  }
                                  onKeyDown={(event) => {
                                    if (event.key === 'Enter') {
                                      event.preventDefault();
                                      void handleQuickAddTask(goal.id);
                                    }
                                  }}
                                  placeholder="Adicionar nova tarefa nesta meta..."
                                  className="h-9 text-xs"
                                  disabled={isBusy}
                                />
                                <Button
                                  type="button"
                                  variant="secondary"
                                  size="sm"
                                  disabled={
                                    isBusy ||
                                    (newTaskDrafts[goal.id] ?? '').trim()
                                      .length < 2
                                  }
                                  onClick={() =>
                                    void handleQuickAddTask(goal.id)
                                  }
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                  Adicionar
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </TabsContent>
              );
            })}
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
