import * as React from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  PlusCircle,
  Trash2,
  User,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import {
  getLevelBadgeVariant,
  getStatusBadgeVariant,
  type MemberPdiRow,
} from './pdi-helpers';

interface MemberPdiDetailDialogProps {
  memberRow: MemberPdiRow | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isManagerOrAdmin: boolean;
  busyGoalId: string | null;
  onStatusChange: (goalId: string, status: PdiStatus) => Promise<void>;
  onDelete: (goalId: string) => Promise<void>;
  onAddTaskForMember: (memberId: string, level: PdiLevel) => void;
}

export function MemberPdiDetailDialog({
  memberRow,
  open,
  onOpenChange,
  isManagerOrAdmin,
  busyGoalId,
  onStatusChange,
  onDelete,
  onAddTaskForMember,
}: MemberPdiDetailDialogProps) {
  const [activeLevel, setActiveLevel] = React.useState<PdiLevel>('INICIANTE');

  React.useEffect(() => {
    if (memberRow && open) {
      setActiveLevel(memberRow.currentLevel);
    }
  }, [memberRow, open]);

  if (!memberRow) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle className="flex items-center gap-2 text-xl">
              <User className="h-5 w-5 text-primary" aria-hidden="true" />
              {memberRow.name}
            </DialogTitle>
            <Badge variant={getLevelBadgeVariant(memberRow.currentLevel)}>
              Nível {PDI_LEVEL_LABELS[memberRow.currentLevel]}
            </Badge>
          </div>
          <DialogDescription>
            {memberRow.department ? `${memberRow.department} • ` : ''}
            {memberRow.completedGoals} de {memberRow.totalGoals} tarefas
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
                    onAddTaskForMember(memberRow.memberId, activeLevel)
                  }
                >
                  <PlusCircle className="h-4 w-4" aria-hidden="true" />
                  Nova tarefa ({PDI_LEVEL_LABELS[activeLevel]})
                </Button>
              )}
            </div>

            {PDI_LEVEL_ORDER.map((level) => {
              const levelGoals = memberRow.byLevel[level];

              return (
                <TabsContent key={level} value={level} className="space-y-3">
                  {levelGoals.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                      Nenhuma tarefa cadastrada no nível{' '}
                      <span className="font-medium text-foreground">
                        {PDI_LEVEL_LABELS[level]}
                      </span>{' '}
                      para este membro.
                    </div>
                  ) : (
                    <div className="divide-y divide-border rounded-lg border border-border bg-background/60">
                      {levelGoals.map((goal) => {
                        const isBusy = busyGoalId === goal.id;
                        return (
                          <div
                            key={goal.id}
                            className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between"
                          >
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-medium text-foreground">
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
                              <p className="text-sm text-muted-foreground whitespace-pre-line">
                                {goal.description}
                              </p>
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
                                  aria-label={`Alterar status da tarefa ${goal.title}`}
                                  className="h-9 w-40"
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

                              {isManagerOrAdmin && (
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="icon"
                                  disabled={isBusy}
                                  onClick={() => void onDelete(goal.id)}
                                  aria-label={`Excluir tarefa ${goal.title}`}
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </Button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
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
